const { Request, Response, NextFunction } = require('express');
const { ProductionPlan, ProductionOrder, ProductionBatchModel, ProductionTeam, ProductionTeamMember, ProductionOutputReport, ProductionWastageReport, InventoryBalance, Company, Employee, PlanStatus, Priority } = require('../models');

exports.getProductionPlans = async (req, res, next) => {
  try {
    const { status, locationId, search, page = '1', limit = '10' } = req.query;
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

    if (search) {
      query.$or = [
        { planNumber: { $regex: search , $options: 'i' } },
        { instructions: { $regex: search , $options: 'i' } },
      ];
    }

    const [plans, total] = await Promise.all([
      ProductionPlan.find(query)
        .populate('locationId', 'name code')
        .populate('productId', 'name sku')
        .populate('variantId', 'variantName sku')

        .populate('outputUnitId', 'symbol')
        .populate('assignedWorkerId', 'fullName employeeId')
        .populate('createdById', 'fullName')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      ProductionPlan.countDocuments(query),
    ]);

    const formattedPlans = plans.map((pl) => ({
      ...pl,
      id: pl.id || pl._id,
    }));

    return res.status(200).json({
      success: true,
      data: {
        plans: formattedPlans,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductionPlanById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const plan = await ProductionPlan.findOne({ $or: [{ _id: id }, { id }] })
      .populate('locationId')
      .populate('productId')
      .populate('variantId')
      .populate('outputUnitId')
      .populate('assignedWorkerId', 'fullName employeeId')
      .populate('createdById', 'fullName')
      .lean();

    if (!plan) return res.status(404).json({ success: false, error: { code: 404, message: 'Production plan not found' } });

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== plan.locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden' } });
    }

    const productionOrders = await ProductionOrder.find({ planId: plan.id }).populate('supervisorId', 'fullName').lean();

    return res.status(200).json({ success: true, data: { ...plan, productionOrders } });
  } catch (error) {
    next(error);
  }
};

exports.createProductionPlan = async (req, res, next) => {
  try {
    const { locationId, plannedDate, expectedStartTime, expectedCompletionTime, productId, variantId, targetQuantity, outputUnitId, priority, instructions } = req.body;

    if (!locationId || !productId || !targetQuantity) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location, product, and target quantity are required' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Branch manager can only plan production for their own branch' } });
    }

    const isWorker = req.user?.role === 'PRODUCTION_WORKER';
    const initialStatus = isWorker ? 'PENDING_CREATION_APPROVAL' : 'SCHEDULED';

    const count = await ProductionPlan.countDocuments();
    const planNumber = `PLN-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const plan = await ProductionPlan.create({
      planNumber,
      locationId,
      plannedDate: plannedDate ? new Date(plannedDate) : new Date(),
      expectedStartTime: expectedStartTime ? new Date(expectedStartTime) : null,
      expectedCompletionTime: expectedCompletionTime ? new Date(expectedCompletionTime) : null,
      productId,
      variantId: variantId || null,

      targetQuantity: parseFloat(targetQuantity),
      outputUnitId: outputUnitId || null,
      priority: priority ? priority : 'NORMAL',
      instructions,
      assignedWorkerId: req.body.assignedWorkerId || null,
      createdById: req.user?.userId,
      creatorRole: req.user?.role || 'SYSTEM',
      status: initialStatus,
      companyId,
    });

    const msg = isWorker
      ? 'Production task request submitted for Branch Manager approval before production starts'
      : 'Production task assigned and scheduled successfully';

    return res.status(201).json({ success: true, message: msg, data: plan });
  } catch (error) {
    next(error);
  }
};

exports.approveTaskRequest = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'BRANCH_MANAGER') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Unauthorized to approve task requests' } });
    }

    const { id } = req.params;
    const plan = await ProductionPlan.findOne({ $or: [{ _id: id }, { id }] });

    if (!plan) return res.status(404).json({ success: false, error: { code: 404, message: 'Plan not found' } });
    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== plan.locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Branch managers can only approve tasks for their assigned branch.' } });
    }

    const updated = await ProductionPlan.findOneAndUpdate(
      { _id: plan.id, status: 'PENDING_CREATION_APPROVAL' },
      { $set: { status: 'SCHEDULED' } },
      { new: true }
    );

    if (!updated) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Task request is not pending approval or already approved' } });
    }

    return res.status(200).json({ success: true, message: 'Worker production task request approved. Production authorized to start.', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.getCapacityCheck = async (req, res, next) => {
  try {
    const { productId, locationId } = req.query;
    if (!productId || !locationId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Product ID and Location ID are required' } });
    }


    let maxBatchesProducible = Infinity;
    const rawMaterialStatus = [];

    for (const item of items) {
      const balance = await InventoryBalance.findOne({
        locationId,
        itemType: 'RAW_MATERIAL',
        itemId: item.rawMaterialId,
      });

      const available = balance ? Number(balance.availableQuantity) : 0;
      const requiredPerBatch = Number(item.requiredQuantity);
      const batchesForThisMat = requiredPerBatch > 0 ? Math.floor(available / requiredPerBatch) : Infinity;

      if (batchesForThisMat < maxBatchesProducible) {
        maxBatchesProducible = batchesForThisMat;
      }

      const rawMat = item.rawMaterialId;
      const unitObj = item.unitId;
      rawMaterialStatus.push({
        rawMaterialId: item.rawMaterialId,
        rawMaterialName: rawMat?.name || 'Raw Material',
        materialCode: rawMat?.materialCode,
        requiredPerBatch,
        availableQuantity: available,
        producibleBatches: batchesForThisMat,
        unit: unitObj?.symbol || 'kg',
      });
    }

    const maxCapacityOutput = maxBatchesProducible === Infinity ? 0 : maxBatchesProducible * baseOutput;

    return res.status(200).json({
      success: true,
      data: {
        productId,
        locationId,

        baseOutputQuantity: baseOutput,
        maxBatchesProducible: maxBatchesProducible === Infinity ? 0 : maxBatchesProducible,
        maxCapacityOutput,
        rawMaterialStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.approveProductionPlan = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can approve production plans' } });
    }

    const { id } = req.params;
    const plan = await ProductionPlan.findOne({ $or: [{ _id: id }, { id }] });
    if (!plan) return res.status(404).json({ success: false, error: { code: 404, message: 'Plan not found' } });

    const updated = await ProductionPlan.findOneAndUpdate(
      { _id: plan.id },
      { $set: { status: 'APPROVED' } },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Production plan approved', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.convertPlanToOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { plannedStartDate, plannedEndDate, supervisorId } = req.body;

    const plan = await ProductionPlan.findOne({ $or: [{ _id: id }, { id }] });

    if (!plan) return res.status(404).json({ success: false, error: { code: 404, message: 'Plan not found' } });

    const count = await ProductionOrder.countDocuments();
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    // assignedWorkerId is an Employee, while supervisorId is a User: resolve the
    // worker's linked login account instead of storing the employee id in a user ref.
    let assignedSupervisor = supervisorId || null;
    if (!assignedSupervisor && plan.assignedWorkerId) {
      const worker = await Employee.findOne({ $or: [{ _id: plan.assignedWorkerId }, { id: plan.assignedWorkerId }] });
      assignedSupervisor = worker?.userId || null;
    }

    const order = await ProductionOrder.create({
      orderNumber,
      planId: plan.id,
      locationId: plan.locationId,
      productId: plan.productId,
      variantId: plan.variantId,

      targetQuantity: plan.targetQuantity,
      plannedStartDate: plannedStartDate ? new Date(plannedStartDate) : new Date(),
      plannedEndDate: plannedEndDate ? new Date(plannedEndDate) : new Date(Date.now() + 86400000),
      priority: plan.priority,
      supervisorId: assignedSupervisor,
      status: 'SCHEDULED',
      companyId,
    });

    // Auto-create Production Execution Batch so it immediately appears in Product Maker workspace
    const batchCount = await ProductionBatchModel.countDocuments();
    const batchNumber = `BAT-${new Date().getFullYear()}-${String(batchCount + 1).padStart(4, '0')}`;

    const batch = await ProductionBatchModel.create({
      batchNumber,
      productionOrderId: order.id,
      locationId: plan.locationId,
      productId: plan.productId,
      variantId: plan.variantId,

      plannedQuantity: plan.targetQuantity,
      supervisorId: assignedSupervisor,
      status: 'PLANNED',
      companyId,
    });

    await ProductionPlan.updateOne({ _id: plan.id }, { status: 'IN_PROGRESS' });

    return res.status(201).json({
      success: true,
      message: 'Production order & execution batch created successfully. Assigned to worker workspace.',
      data: { order, batch },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMaterialRequirements = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const order = await ProductionOrder.findOne({ $or: [{ _id: orderId }, { id: orderId }] });

    if (!order) return res.status(404).json({ success: false, error: { code: 404, message: 'Production order not found' } });

    const targetOutput = Number(order.targetQuantity);

    const requirements = [];
    let isReady = true;


    return res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        readinessStatus: isReady ? 'READY' : 'MATERIAL_SHORTAGE',
        requirements,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductionTeams = async (req, res, next) => {
  try {
    const teams = await ProductionTeam.find()
      .populate('locationId', 'name')
      .populate('teamLeaderId', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { teams } });
  } catch (error) {
    next(error);
  }
};

exports.createProductionTeam = async (req, res, next) => {
  try {
    const { teamName, locationId, teamLeaderId } = req.body;
    if (!teamName || !locationId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Team name and location are required' } });
    }

    const company = await Company.findOne();

    const team = await ProductionTeam.create({
      teamName,
      locationId,
      teamLeaderId: teamLeaderId || null,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Production team created successfully', data: team });
  } catch (error) {
    next(error);
  }
};

exports.createShortageRequest = async (req, res, next) => {
  try {
    const { locationId, rawMaterialId, requestedQuantity, notes } = req.body;
    if (!locationId || !rawMaterialId || !requestedQuantity) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location, raw material, and requested quantity are required' } });
    }

    const { Notification, User } = require('../models');
    const company = await Company.findOne();

    // Create notification for Owner & Branch Manager
    const owners = await User.find({ role: 'OWNER_ADMIN' }).lean();
    for (const owner of owners) {
      await Notification.create({
        userId: owner.id,
        title: 'Raw Material Shortage Request',
        message: `Shortage logged for raw material ${rawMaterialId} at location ${locationId}. Requested Qty: ${requestedQuantity}`,
        category: 'RAW_MATERIAL_SHORTAGE',
        companyId: company?.id,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Raw material shortage request logged and escalated to Owner for purchasing/supply',
      data: { locationId, rawMaterialId, requestedQuantity, notes, requestedBy: req.user?.userId },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductionOverview = async (req, res, next) => {
  try {
    const employeeQuery = { category: 'PRODUCTION_WORKER' };
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.companyId) {
      employeeQuery.companyId = req.user.companyId;
    }
    // A production worker only ever sees their own numbers.
    if (req.user?.role === 'PRODUCTION_WORKER') {
      employeeQuery.userId = req.user.userId;
    }

    const productionEmployees = await Employee.find(employeeQuery).sort({ fullName: 1 }).lean();
    const employeeIds = productionEmployees.map((employee) => employee.id || employee._id);

    const [planStats, outputStats, wastageStats, teamStats] = await Promise.all([
      ProductionPlan.aggregate([
        { $match: { assignedWorkerId: { $in: employeeIds } } },
        { $group: { _id: '$assignedWorkerId', plans: { $sum: 1 }, targetQuantity: { $sum: '$targetQuantity' } } },
      ]),
      ProductionOutputReport.aggregate([
        { $match: { employeeId: { $in: employeeIds } } },
        { $group: { _id: '$employeeId', outputReports: { $sum: 1 }, outputQuantity: { $sum: '$outputQuantity' } } },
      ]),
      ProductionWastageReport.aggregate([
        { $match: { reportedById: { $in: employeeIds } } },
        { $group: { _id: '$reportedById', wastageReports: { $sum: 1 }, wastageQuantity: { $sum: '$quantity' } } },
      ]),
      ProductionTeamMember.aggregate([
        { $match: { employeeId: { $in: employeeIds } } },
        { $group: { _id: '$employeeId', teams: { $sum: 1 } } },
      ]),
    ]);

    const toMap = (rows) => rows.reduce((acc, row) => { acc[row._id] = row; return acc; }, {});
    const planMap = toMap(planStats);
    const outputMap = toMap(outputStats);
    const wastageMap = toMap(wastageStats);
    const teamMap = toMap(teamStats);

    const employees = productionEmployees.map((employee) => {
      const employeeId = employee.id || employee._id;
      const plans = planMap[employeeId] || {};
      const output = outputMap[employeeId] || {};
      const wastage = wastageMap[employeeId] || {};
      const teams = teamMap[employeeId] || {};

      return {
        id: employeeId,
        fullName: employee.fullName,
        employeeCode: employee.employeeId,
        locationId: employee.locationId,
        plans: plans.plans || 0,
        targetQuantity: plans.targetQuantity || 0,
        outputReports: output.outputReports || 0,
        outputQuantity: output.outputQuantity || 0,
        wastageReports: wastage.wastageReports || 0,
        wastageQuantity: wastage.wastageQuantity || 0,
        teams: teams.teams || 0,
      };
    });

    const totals = employees.reduce(
      (acc, row) => ({
        plans: acc.plans + row.plans,
        targetQuantity: acc.targetQuantity + row.targetQuantity,
        outputReports: acc.outputReports + row.outputReports,
        outputQuantity: acc.outputQuantity + row.outputQuantity,
        wastageReports: acc.wastageReports + row.wastageReports,
        wastageQuantity: acc.wastageQuantity + row.wastageQuantity,
        teams: acc.teams + row.teams,
      }),
      { plans: 0, targetQuantity: 0, outputReports: 0, outputQuantity: 0, wastageReports: 0, wastageQuantity: 0, teams: 0 }
    );

    return res.status(200).json({ success: true, data: { employees, totals } });
  } catch (error) {
    next(error);
  }
};
