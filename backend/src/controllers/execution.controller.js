const mongoose = require('mongoose');
const { Request, Response, NextFunction } = require('express');
const { ProductionBatchModel, ProductionOrder, MaterialIssue, MaterialIssueItem, MaterialReturn, MaterialReturnItem, ProductionWastageReport, ProductionOutputReport, InventoryTransaction, InventoryBalance, Company, Employee, BatchExecutionStatus, ItemType, TransactionType } = require('../models');

const minutesBetween = (start, end = new Date()) => Math.max(0, (new Date(end) - new Date(start)) / 60000);

// lean() rows don't get Mongoose defaults for older documents; normalize work fields everywhere.
const withWorkFields = (batch) => {
  const obj = batch?.toObject ? batch.toObject() : { ...batch };
  return {
    ...obj,
    id: obj.id || obj._id,
    workStatus: obj.workStatus || 'NOT_STARTED',
    workStartTime: obj.workStartTime || null,
    workEndTime: obj.workEndTime || null,
    workSegmentStart: obj.workSegmentStart || null,
    breakStartTime: obj.breakStartTime || null,
    totalWorkMinutes: Number(obj.totalWorkMinutes || 0),
    totalBreakMinutes: Number(obj.totalBreakMinutes || 0),
    breakCount: Number(obj.breakCount || 0),
    breaks: Array.isArray(obj.breaks) ? obj.breaks : [],
  };
};

// Resolve the Employee record linked to the logged-in user (or the user itself
// if legacy data stored an Employee id in supervisorId).
const findLinkedEmployee = async (userId) => {
  if (!userId) return null;
  return Employee.findOne({ $or: [{ userId }, { _id: userId }, { id: userId }] }).lean();
};

const isWorkOwnerForbidden = async (req, res, batch) => {
  const role = req.user?.role;
  const canLogWork = ['OWNER_ADMIN', 'BRANCH_MANAGER', 'SUPER_ADMIN', 'PRODUCTION_WORKER'].includes(role);
  if (!canLogWork) {
    res.status(403).json({ success: false, error: { code: 403, message: 'Not authorized to log work on this batch' } });
    return true;
  }
  if (role !== 'PRODUCTION_WORKER') return false;

  const linkedEmployee = await findLinkedEmployee(req.user?.userId);
  const workerIds = [req.user?.userId, linkedEmployee?._id, linkedEmployee?.id, batch.workedByUserId].filter(Boolean);
  if (batch.supervisorId && !workerIds.includes(batch.supervisorId)) {
    res.status(403).json({ success: false, error: { code: 403, message: 'This production batch is assigned to another employee' } });
    return true;
  }
  return false;
};

// Close any running work/break segment and return authoritative totals.
const settleOpenWork = (batch, endTime = new Date()) => {
  let totalWorkMinutes = Number(batch.totalWorkMinutes || 0);
  let totalBreakMinutes = Number(batch.totalBreakMinutes || 0);
  let breakCount = Number(batch.breakCount || 0);
  const breaks = Array.isArray(batch.breaks) ? batch.breaks.map((b) => ({ ...b })) : [];

  if (batch.workStatus === 'WORKING' && batch.workSegmentStart) {
    totalWorkMinutes += minutesBetween(batch.workSegmentStart, endTime);
  }
  if (batch.workStatus === 'ON_BREAK' && batch.breakStartTime) {
    const durationMinutes = minutesBetween(batch.breakStartTime, endTime);
    totalBreakMinutes += durationMinutes;
    const openBreak = [...breaks].reverse().find((b) => !b.endedAt);
    if (openBreak) {
      openBreak.endedAt = endTime;
      openBreak.durationMinutes = durationMinutes;
    } else {
      breakCount += 1;
      breaks.push({ startedAt: batch.breakStartTime, endedAt: endTime, durationMinutes });
    }
  }

  return { totalWorkMinutes, totalBreakMinutes, breakCount, breaks, endTime };
};

exports.getExecutionBatches = async (req, res, next) => {
  try {
    const { status, locationId, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (status) query.status = status ;

    if (locationId) {
      query.locationId = locationId ;
    } else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    const [batches, total] = await Promise.all([
      ProductionBatchModel.find(query)
        .populate('locationId', 'name')
        .populate('productId', 'name sku')
        .populate('variantId', 'variantName')
        .populate('supervisorId', 'fullName')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      ProductionBatchModel.countDocuments(query),
    ]);

    const batchIds = batches.map((b) => b._id);
    const outputReports = await ProductionOutputReport.find({ batchId: { $in: batchIds }, status: { $in: ['SUBMITTED', 'APPROVED'] } }).lean();
    const outputByBatchId = {};
    for (const rep of outputReports) {
      const bid = String(rep.batchId || '');
      outputByBatchId[bid] = (outputByBatchId[bid] || 0) + Number(rep.outputQuantity || 0);
    }

    // supervisorId is a User ref, but older rows may store an Employee id.
    // Resolve the employee so the worker always sees who the task is assigned to.
    const employeeIds = batches.map((b) => b.supervisorId).filter((id) => typeof id === 'string');
    const employees = employeeIds.length
      ? await Employee.find({ _id: { $in: employeeIds } }).select('fullName employeeId userId').lean()
      : [];
    const employeeById = new Map(employees.map((e) => [e._id, e]));

    const formattedBatches = batches.map((b) => {
      const emp = employeeById.get(b.supervisorId);
      const assignedTo = b.supervisorId && typeof b.supervisorId === 'object'
        ? b.supervisorId
        : emp
        ? { id: emp._id, fullName: emp.fullName, employeeId: emp.employeeId, userId: emp.userId }
        : null;

      const bid = String(b._id || '');
      const reportedQty = outputByBatchId[bid];
      const displayQty = (b.status === 'COMPLETED' || b.status === 'APPROVED')
        ? b.actualQuantity
        : (reportedQty !== undefined ? reportedQty : b.actualQuantity);

      return {
        ...withWorkFields(b),
        actualQuantity: displayQty,
        assignedTo,
        assignedToName: assignedTo?.fullName || 'Unassigned',
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        batches: formattedBatches,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createExecutionBatch = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { plannedQuantity, notes } = req.body;

    const order = await ProductionOrder.findOne({ $or: [{ _id: orderId }, { id: orderId }] });

    if (!order) return res.status(404).json({ success: false, error: { code: 404, message: 'Production order not found' } });

    const count = await ProductionBatchModel.countDocuments();
    const batchNumber = `BAT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const batch = await ProductionBatchModel.create({
      batchNumber,
      productionOrderId: order.id,
      locationId: order.locationId,
      productId: order.productId,
      variantId: order.variantId,

      plannedQuantity: plannedQuantity ? parseFloat(plannedQuantity) : order.targetQuantity,
      supervisorId: order.supervisorId,
      status: 'PLANNED',
      notes,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Production batch created successfully', data: batch });
  } catch (error) {
    next(error);
  }
};

exports.startBatch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: id }, { id }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    const updated = await ProductionBatchModel.findOneAndUpdate(
      { _id: batch.id },
      {
        $set: {
          status: 'IN_PROGRESS',
          actualStartTime: batch.actualStartTime || new Date(),
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Production batch started', data: withWorkFields(updated) });
  } catch (error) {
    next(error);
  }
};

// Worker clicks "Start Work" on their assigned task. The work timer starts here,
// independent of the manager's batch status so the existing manager-start flow still works.
exports.startWork = async (req, res, next) => {
  try {
    const { id } = req.params;
    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: id }, { id }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });
    if (await isWorkOwnerForbidden(req, res, batch)) return;

    if (batch.workStatus !== 'NOT_STARTED') {
      return res.status(400).json({ success: false, error: { code: 400, message: `Work is already ${String(batch.workStatus).replace('_', ' ').toLowerCase()}` } });
    }
    if (['COMPLETED', 'APPROVED', 'CANCELLED', 'SUBMITTED_FOR_REVIEW'].includes(batch.status)) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'This batch is no longer open for work' } });
    }

    // Self-heal legacy Employee-id supervisor refs so display and auth stay consistent.
    let supervisorId = batch.supervisorId;
    if (supervisorId && typeof supervisorId === 'string') {
      const assignedEmployee = await findLinkedEmployee(supervisorId);
      if (assignedEmployee?.userId && assignedEmployee.userId !== supervisorId) {
        supervisorId = assignedEmployee.userId;
      }
    }

    const now = new Date();
    const update = {
      $set: {
        supervisorId,
        workStatus: 'WORKING',
        workStartTime: now,
        workSegmentStart: now,
        workEndTime: null,
        breakStartTime: null,
        totalWorkMinutes: 0,
        totalBreakMinutes: 0,
        breakCount: 0,
        breaks: [],
        workedByUserId: req.user?.userId || null,
        actualStartTime: batch.actualStartTime || now,
      },
    };
    if (batch.status === 'PLANNED' || batch.status === 'MATERIAL_ISSUED') {
      update.$set.status = 'IN_PROGRESS';
    }

    const updated = await ProductionBatchModel.findOneAndUpdate({ _id: batch.id }, update, { new: true });
    return res.status(200).json({ success: true, message: 'Work started. Working hours are now being tracked.', data: withWorkFields(updated) });
  } catch (error) {
    next(error);
  }
};

exports.takeBreak = async (req, res, next) => {
  try {
    const { id } = req.params;
    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: id }, { id }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });
    if (await isWorkOwnerForbidden(req, res, batch)) return;

    if (batch.workStatus !== 'WORKING') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Start work before taking a break' } });
    }

    const now = new Date();
    const totalWorkMinutes = Number(batch.totalWorkMinutes || 0) + (batch.workSegmentStart ? minutesBetween(batch.workSegmentStart, now) : 0);
    const breaks = Array.isArray(batch.breaks) ? batch.breaks.map((b) => ({ ...b })) : [];
    breaks.push({ startedAt: now, endedAt: null, durationMinutes: 0 });

    const updated = await ProductionBatchModel.findOneAndUpdate(
      { _id: batch.id },
      {
        $set: {
          workStatus: 'ON_BREAK',
          breakStartTime: now,
          workSegmentStart: null,
          totalWorkMinutes,
          breakCount: Number(batch.breakCount || 0) + 1,
          breaks,
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Break started. Working hours paused.', data: withWorkFields(updated) });
  } catch (error) {
    next(error);
  }
};

exports.resumeWork = async (req, res, next) => {
  try {
    const { id } = req.params;
    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: id }, { id }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });
    if (await isWorkOwnerForbidden(req, res, batch)) return;

    if (batch.workStatus !== 'ON_BREAK') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'You are not currently on a break' } });
    }

    const now = new Date();
    const durationMinutes = batch.breakStartTime ? minutesBetween(batch.breakStartTime, now) : 0;
    const breaks = Array.isArray(batch.breaks) ? batch.breaks.map((b) => ({ ...b })) : [];
    const openBreak = [...breaks].reverse().find((b) => !b.endedAt);
    if (openBreak) {
      openBreak.endedAt = now;
      openBreak.durationMinutes = durationMinutes;
    } else {
      breaks.push({ startedAt: batch.breakStartTime || now, endedAt: now, durationMinutes });
    }

    const updated = await ProductionBatchModel.findOneAndUpdate(
      { _id: batch.id },
      {
        $set: {
          workStatus: 'WORKING',
          workSegmentStart: now,
          breakStartTime: null,
          totalBreakMinutes: Number(batch.totalBreakMinutes || 0) + durationMinutes,
          breaks,
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Back to work. Timer resumed.', data: withWorkFields(updated) });
  } catch (error) {
    next(error);
  }
};

exports.endWork = async (req, res, next) => {
  try {
    const { id } = req.params;
    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: id }, { id }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });
    if (await isWorkOwnerForbidden(req, res, batch)) return;

    if (batch.workStatus !== 'WORKING' && batch.workStatus !== 'ON_BREAK') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Work has not been started' } });
    }

    const settled = settleOpenWork(batch);
    const updated = await ProductionBatchModel.findOneAndUpdate(
      { _id: batch.id },
      {
        $set: {
          workStatus: 'ENDED',
          workEndTime: settled.endTime,
          workSegmentStart: null,
          breakStartTime: null,
          totalWorkMinutes: settled.totalWorkMinutes,
          totalBreakMinutes: settled.totalBreakMinutes,
          breakCount: settled.breakCount,
          breaks: settled.breaks,
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Task ended. Working hours saved.', data: withWorkFields(updated) });
  } catch (error) {
    next(error);
  }
};

exports.issueMaterialsForBatch = async (req, res, next) => {
  try {
    const { id: batchId } = req.params;
    const { items, notes } = req.body;

    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: batchId }, { id: batchId }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    const count = await MaterialIssue.countDocuments();
    const issueNumber = `ISS-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const issue = await MaterialIssue.create({
      issueNumber,
      batchId: batch.id,
      locationId: batch.locationId,
      issuedById: req.user?.userId,
      notes,
      companyId: company?.id,
    });

    const createdItems = [];
    for (const i of items) {
      const issuedQty = parseFloat(i.issuedQuantity);
      const mItem = await MaterialIssueItem.create({
        materialIssueId: issue.id,
        rawMaterialId: i.rawMaterialId,
        issuedQuantity: issuedQty,
        unitId: i.unitId || null,
      });
      createdItems.push(mItem);

      await InventoryTransaction.create({
        transactionNumber: `TXN-CONS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        locationId: batch.locationId,
        itemType: 'RAW_MATERIAL',
        itemId: i.rawMaterialId,
        quantity: -issuedQty,
        unitId: i.unitId || null,
        transactionType: 'PRODUCTION_CONSUMPTION',
        referenceDocType: 'MaterialIssue',
        referenceDocId: issue.id,
        createdById: req.user?.userId,
        companyId: company?.id,
      });

      await InventoryBalance.findOneAndUpdate(
        { locationId: batch.locationId, itemType: 'RAW_MATERIAL', itemId: i.rawMaterialId },
        {
          $inc: { availableQuantity: -issuedQty },
          $set: { lastMovementDate: new Date() },
        }
      );
    }

    await ProductionBatchModel.updateOne({ _id: batch.id }, { status: 'MATERIAL_ISSUED' });

    return res.status(201).json({ success: true, message: 'Materials issued and inventory deducted successfully', data: { ...issue.toObject(), items: createdItems } });
  } catch (error) {
    next(error);
  }
};

exports.submitOutputReport = async (req, res, next) => {
  try {
    const { id: batchId } = req.params;
    const { outputQuantity, variantId, unitId, notes } = req.body;

    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: batchId }, { id: batchId }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    const qty = parseFloat(outputQuantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Output quantity must be greater than zero' } });
    }
    if (['SUBMITTED_FOR_REVIEW', 'APPROVED', 'COMPLETED'].includes(batch.status)) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Output for this batch has already been submitted' } });
    }

    const count = await ProductionOutputReport.countDocuments();
    const reportNumber = `OUT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || batch.companyId || (await Company.findOne())?.id || null;
    const linkedEmployee = await findLinkedEmployee(batch.workedByUserId || batch.supervisorId || req.user?.userId);

    const report = await ProductionOutputReport.create({
      reportNumber,
      batchId: batch.id,
      variantId: variantId || batch.variantId,
      employeeId: linkedEmployee?._id || null,
      outputQuantity: qty,
      unitId: unitId || null,
      notes,
      status: 'SUBMITTED',
      companyId,
    });

    // Keep the existing submit-output flow working even if the worker didn't press End Task.
    const workUpdate = (batch.workStatus === 'WORKING' || batch.workStatus === 'ON_BREAK')
      ? (() => {
          const settled = settleOpenWork(batch);
          return {
            workStatus: 'ENDED',
            workEndTime: settled.endTime,
            workSegmentStart: null,
            breakStartTime: null,
            totalWorkMinutes: settled.totalWorkMinutes,
            totalBreakMinutes: settled.totalBreakMinutes,
            breakCount: settled.breakCount,
            breaks: settled.breaks,
          };
        })()
      : {};

    // Move batch status to SUBMITTED_FOR_REVIEW for Branch Manager review & approval
    await ProductionBatchModel.updateOne({ _id: batch.id }, { $set: { status: 'SUBMITTED_FOR_REVIEW', ...workUpdate } });

    return res.status(201).json({ success: true, message: 'Production output reported successfully. Submitted for Manager review.', data: report });
  } catch (error) {
    next(error);
  }
};

exports.confirmBatchCompletion = async (req, res, next) => {
  try {
    const { id: batchId } = req.params;

    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: batchId }, { id: batchId }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== batch.locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Branch managers can only approve production for their assigned location.' } });
    }

    const outputReports = await ProductionOutputReport.find({ batchId: batch.id }).lean();
    let totalOutput = 0;
    for (const rep of outputReports) {
      if (rep.status === 'APPROVED' || rep.status === 'SUBMITTED') {
        totalOutput += Number(rep.outputQuantity);
      }
    }

    // Atomic state lock check to prevent duplicate approval & duplicate inventory postings
    const updatedBatch = await ProductionBatchModel.findOneAndUpdate(
      {
        _id: batch.id,
        $or: [{ status: 'SUBMITTED_FOR_REVIEW' }, { status: 'IN_PROGRESS' }, { status: 'MATERIAL_ISSUED' }, { status: 'PLANNED' }],
      },
      {
        $set: {
          status: 'COMPLETED',
          actualQuantity: totalOutput,
          actualEndTime: new Date(),
        },
      },
      { new: true }
    );

    if (!updatedBatch) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: `Batch ${batch.batchNumber} is not pending review or has already been approved/completed.` },
      });
    }

    // Calculate ACTUAL Raw Material Consumption = Issued - Returned + Wastage
    const materialIssues = await MaterialIssue.find({ batchId: batch.id }).lean();
    const issueIds = materialIssues.map((m) => m.id);
    const issueItems = await MaterialIssueItem.find({ materialIssueId: { $in: issueIds } }).lean();

    const returns = await MaterialReturn.find({ batchId: batch.id }).lean();
    const returnIds = returns.map((r) => r.id);
    const returnItems = await MaterialReturnItem.find({ returnId: { $in: returnIds } }).lean();

    const wastageReports = await ProductionWastageReport.find({ batchId: batch.id }).lean();

    const actualConsumptionMap = {}; // rawMaterialId -> quantity

    for (const item of issueItems) {
      const rmId = item.rawMaterialId;
      actualConsumptionMap[rmId] = (actualConsumptionMap[rmId] || 0) + Number(item.issuedQuantity);
    }
    for (const item of returnItems) {
      const rmId = item.rawMaterialId;
      actualConsumptionMap[rmId] = (actualConsumptionMap[rmId] || 0) - Number(item.returnedQuantity);
    }
    for (const item of wastageReports) {
      const rmId = item.rawMaterialId;
      if (rmId) {
        actualConsumptionMap[rmId] = (actualConsumptionMap[rmId] || 0) + Number(item.quantity);
      }
    }

    // Negative Inventory Check before deducting stock
    for (const [rawMaterialId, actualQty] of Object.entries(actualConsumptionMap)) {
      if (actualQty > 0) {
        const balance = await InventoryBalance.findOne({
          locationId: batch.locationId,
          itemType: 'RAW_MATERIAL',
          itemId: rawMaterialId,
        });

        const available = balance ? Number(balance.availableQuantity) : 0;
        if (available < actualQty) {
          // Rollback status lock if stock insufficient
          await ProductionBatchModel.updateOne({ _id: batch.id }, { status: 'SUBMITTED_FOR_REVIEW' });
          return res.status(400).json({
            success: false,
            error: {
              code: 400,
              message: `Insufficient stock for raw material ${rawMaterialId}. Available: ${available}, Required: ${actualQty}. Approval halted.`,
            },
          });
        }
      }
    }

    const company = await Company.findOne();

    // Finalize raw material deductions
    for (const [rawMaterialId, actualQty] of Object.entries(actualConsumptionMap)) {
      if (actualQty > 0) {
        await InventoryBalance.findOneAndUpdate(
          { locationId: batch.locationId, itemType: 'RAW_MATERIAL', itemId: rawMaterialId },
          {
            $inc: { availableQuantity: -actualQty },
            $set: { lastMovementDate: new Date() },
          }
        );

        await InventoryTransaction.create({
          transactionNumber: `TXN-CONS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          locationId: batch.locationId,
          itemType: 'RAW_MATERIAL',
          itemId: rawMaterialId,
          quantity: -actualQty,
          transactionType: 'PRODUCTION_CONSUMPTION',
          referenceDocType: 'ProductionBatch',
          referenceDocId: batch.id,
          createdById: req.user?.userId,
          companyId: company?.id,
          notes: `Actual consumption for approved batch ${batch.batchNumber}`,
        });
      }
    }

    // Finalize finished good stock addition
    if (totalOutput > 0) {
      await InventoryTransaction.create({
        transactionNumber: `TXN-PROD-${Date.now()}`,
        locationId: batch.locationId,
        itemType: 'FINISHED_GOOD',
        itemId: batch.productId,
        quantity: totalOutput,
        transactionType: 'PRODUCTION_OUTPUT',
        referenceDocType: 'ProductionBatch',
        referenceDocId: batch.id,
        createdById: req.user?.userId,
        companyId: company?.id,
      });

      await InventoryBalance.findOneAndUpdate(
        { locationId: batch.locationId, itemType: 'FINISHED_GOOD', itemId: batch.productId },
        {
          $inc: { availableQuantity: totalOutput, usableQuantity: totalOutput },
          $set: { lastMovementDate: new Date() },
          $setOnInsert: { companyId: company?.id },
        },
        { upsert: true, new: true }
      );
    }

    // Update Output Reports to APPROVED
    await ProductionOutputReport.updateMany({ batchId: batch.id }, { status: 'APPROVED', reviewedById: req.user?.userId });

    return res.status(200).json({
      success: true,
      message: 'Production batch completion approved. Raw material stock deducted and finished goods posted to inventory successfully.',
      data: updatedBatch,
    });
  } catch (error) {
    next(error);
  }
};

exports.rejectBatchCompletion = async (req, res, next) => {
  try {
    const { id: batchId } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Rejection reason is required' } });
    }

    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: batchId }, { id: batchId }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== batch.locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Branch managers can only review production for their assigned location.' } });
    }

    const updatedBatch = await ProductionBatchModel.findOneAndUpdate(
      { _id: batch.id, $or: [{ status: 'SUBMITTED_FOR_REVIEW' }, { status: 'IN_PROGRESS' }] },
      {
        $set: {
          status: 'REJECTED',
          rejectionReason,
        },
      },
      { new: true }
    );

    if (!updatedBatch) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Batch is not pending review or already processed' } });
    }

    await ProductionOutputReport.updateMany({ batchId: batch.id }, { status: 'REJECTED', reviewedById: req.user?.userId });

    return res.status(200).json({
      success: true,
      message: `Production batch rejected. Reason recorded: ${rejectionReason}. Zero inventory modification made.`,
      data: updatedBatch,
    });
  } catch (error) {
    next(error);
  }
};

exports.createMaterialReturn = async (req, res, next) => {
  try {
    const { id: batchId } = req.params;
    const { items, notes } = req.body;
    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: batchId }, { id: batchId }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    const count = await MaterialReturn.countDocuments();
    const returnNumber = `RET-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const matReturn = await MaterialReturn.create({
      returnNumber,
      batchId: batch.id,
      locationId: batch.locationId,
      returnedById: req.user?.userId,
      notes,
      companyId: company?.id,
    });

    const createdItems = [];
    if (items && Array.isArray(items)) {
      for (const i of items) {
        const item = await MaterialReturnItem.create({
          returnId: matReturn.id,
          rawMaterialId: i.rawMaterialId,
          returnedQuantity: parseFloat(i.returnedQuantity),
          unitId: i.unitId || null,
          reason: i.reason || 'UNUSED_RETURN',
        });
        createdItems.push(item);
      }
    }

    return res.status(201).json({ success: true, message: 'Unused material return logged successfully', data: { ...matReturn.toObject(), items: createdItems } });
  } catch (error) {
    next(error);
  }
};

exports.createWastageReport = async (req, res, next) => {
  try {
    const { id: batchId } = req.params;
    const { rawMaterialId, quantity, reason, category, notes } = req.body;

    const batch = await ProductionBatchModel.findOne({ $or: [{ _id: batchId }, { id: batchId }] });
    if (!batch) return res.status(404).json({ success: false, error: { code: 404, message: 'Batch not found' } });

    const companyId = req.user?.companyId || batch.companyId || (await Company.findOne())?.id || null;
    const linkedEmployee = await findLinkedEmployee(req.user?.userId);

    const report = await ProductionWastageReport.create({
      batchId: batch.id,
      rawMaterialId,
      quantity: parseFloat(quantity),
      category: category || 'MATERIAL_WASTAGE',
      reason: reason || 'PROCESS_LOSS',
      reportedById: linkedEmployee?._id || req.user?.userId || null,
      notes,
      reviewStatus: 'SUBMITTED',
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Material wastage report logged successfully', data: report });
  } catch (error) {
    next(error);
  }
};
