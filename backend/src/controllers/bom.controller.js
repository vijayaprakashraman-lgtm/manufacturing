const { BillOfMaterial, BOMItem, BOMApprovalHistory, Company } = require('../models');

const getBOMs = async (req, res, next) => {
  try {
    const { status, productId, search, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;
    const query = {};
    if (status) query.status = status;
    if (productId) query.productId = productId;
    if (search) {
      query.$or = [
        { bomCode: { $regex: search, $options: 'i' } },
        { bomName: { $regex: search, $options: 'i' } },
      ];
    }
    const [boms, total] = await Promise.all([
      BillOfMaterial.find(query)
        .populate('productId', 'name sku')
        .populate('variantId', 'variantName sku')
        .populate('outputUnitId', 'name symbol')
        .populate('createdById', 'fullName')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      BillOfMaterial.countDocuments(query),
    ]);
    return res.status(200).json({
      success: true,
      data: {
        boms,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getBOMById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bom = await BillOfMaterial.findOne({ _id: id })
      .populate('productId')
      .populate('variantId')
      .populate('outputUnitId')
      .populate('createdById', 'fullName')
      .populate('approvedById', 'fullName')
      .lean();
    if (!bom) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Bill of Materials not found' } });
    }
    const [items, approvals] = await Promise.all([
      BOMItem.find({ bomId: id }).populate('rawMaterialId').populate('unitId').sort({ sequenceNumber: 1 }).lean(),
      BOMApprovalHistory.find({ bomId: id }).populate('userId', 'fullName').sort({ createdAt: -1 }).lean(),
    ]);
    return res.status(200).json({ success: true, data: { ...bom, items, approvals } });
  } catch (error) {
    next(error);
  }
};

const createBOM = async (req, res, next) => {
  try {
    const { bomName, productId, variantId, outputQuantity, outputUnitId, batchSize, effectiveFrom, notes, items } = req.body;
    if (!bomName || !productId || !outputQuantity || !outputUnitId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'BOM name, product, output quantity, and unit are required' } });
    }
    const count = await BillOfMaterial.countDocuments();
    const bomCode = `BOM-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();
    const bom = await BillOfMaterial.create({
      bomCode,
      bomName,
      productId,
      variantId: variantId || null,
      versionNumber: 1,
      outputQuantity: parseFloat(outputQuantity),
      outputUnitId,
      batchSize: batchSize ? parseFloat(batchSize) : 100.0,
      effectiveFrom: effectiveFrom ? new Date(effectiveFrom) : new Date(),
      notes,
      createdById: req.user?.userId,
      status: 'DRAFT',
      companyId: company?._id,
    });
    const createdItems = [];
    if (items && Array.isArray(items)) {
      for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const bItem = await BOMItem.create({
          bomId: bom._id,
          rawMaterialId: item.rawMaterialId,
          requiredQuantity: parseFloat(item.requiredQuantity),
          unitId: item.unitId || null,
          sequenceNumber: index + 1,
          wastagePercentage: parseFloat(item.wastagePercentage || 0),
          notes: item.notes || null,
        });
        createdItems.push(bItem);
      }
    }
    return res.status(201).json({ success: true, message: 'BOM draft created successfully', data: { ...bom.toObject(), items: createdItems } });
  } catch (error) {
    next(error);
  }
};

const submitBOM = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bom = await BillOfMaterial.findOne({ _id: id });
    if (!bom) return res.status(404).json({ success: false, error: { code: 404, message: 'BOM not found' } });
    const updated = await BillOfMaterial.findOneAndUpdate({ _id: id }, { $set: { status: 'PENDING_APPROVAL' } }, { new: true });
    await BOMApprovalHistory.create({
      bomId: id,
      action: 'SUBMITTED',
      userId: req.user?.userId,
      comments: 'BOM submitted for approval',
    });
    return res.status(200).json({ success: true, message: 'BOM submitted for approval', data: updated });
  } catch (error) {
    next(error);
  }
};

const approveBOM = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can approve BOMs' } });
    }
    const { id } = req.params;
    const { comments } = req.body;
    const bom = await BillOfMaterial.findOne({ _id: id });
    if (!bom) return res.status(404).json({ success: false, error: { code: 404, message: 'BOM not found' } });
    const updated = await BillOfMaterial.findOneAndUpdate(
      { _id: id },
      {
        $set: {
          status: 'APPROVED',
          approvedById: req.user.userId,
          approvalDate: new Date(),
        },
      },
      { new: true }
    );
    await BOMApprovalHistory.create({
      bomId: id,
      action: 'APPROVED',
      userId: req.user.userId,
      comments: comments || 'BOM approved successfully',
    });
    return res.status(200).json({ success: true, message: 'BOM approved successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

const rejectBOM = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can reject BOMs' } });
    }
    const { id } = req.params;
    const { comments } = req.body;
    const bom = await BillOfMaterial.findOne({ _id: id });
    if (!bom) return res.status(404).json({ success: false, error: { code: 404, message: 'BOM not found' } });
    const updated = await BillOfMaterial.findOneAndUpdate({ _id: id }, { $set: { status: 'REJECTED' } }, { new: true });
    await BOMApprovalHistory.create({
      bomId: id,
      action: 'REJECTED',
      userId: req.user.userId,
      comments: comments || 'BOM rejected',
    });
    return res.status(200).json({ success: true, message: 'BOM rejected', data: updated });
  } catch (error) {
    next(error);
  }
};

const calculateBOM = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { targetOutputQuantity } = req.body;
    if (!targetOutputQuantity) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Target output quantity is required' } });
    }
    const bom = await BillOfMaterial.findOne({ _id: id }).lean();
    if (!bom) return res.status(404).json({ success: false, error: { code: 404, message: 'BOM not found' } });
    const items = await BOMItem.find({ bomId: id }).populate('rawMaterialId').populate('unitId').lean();
    const baseOutput = Number(bom.outputQuantity);
    const targetOutput = parseFloat(targetOutputQuantity);
    const scaleFactor = targetOutput / baseOutput;
    let totalEstimatedCost = 0;
    const scaledItems = items.map((item) => {
      const baseReq = Number(item.requiredQuantity);
      const wastage = Number(item.wastagePercentage);
      const netQty = baseReq * scaleFactor;
      const wastageQty = netQty * (wastage / 100);
      const grossQty = netQty + wastageQty;
      const rawMat = item.rawMaterialId;
      const unitPrice = rawMat?.estimatedPrice ? Number(rawMat.estimatedPrice) : 0;
      const itemCost = grossQty * unitPrice;
      totalEstimatedCost += itemCost;
      const unitObj = item.unitId;
      return {
        rawMaterialId: item.rawMaterialId,
        rawMaterialName: rawMat?.name,
        baseQuantity: baseReq,
        scaledQuantity: grossQty,
        netQuantity: netQty,
        wastageQuantity: wastageQty,
        unit: unitObj?.symbol,
        unitPrice,
        estimatedCost: itemCost,
      };
    });
    return res.status(200).json({
      success: true,
      data: {
        bomId: bom._id,
        bomName: bom.bomName,
        baseOutputQuantity: baseOutput,
        targetOutputQuantity: targetOutput,
        scaleFactor,
        scaledItems,
        totalEstimatedCost,
        costPerUnit: totalEstimatedCost / targetOutput,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBOMs,
  getBOMById,
  createBOM,
  submitBOM,
  approveBOM,
  rejectBOM,
  calculateBOM,
};
