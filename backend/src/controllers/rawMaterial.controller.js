const { Request, Response, NextFunction } = require('express');
const { RawMaterial, RawMaterialCategory, SupplierMaterial, Company, MaterialType } = require('../models');

exports.getRawMaterials = async (req, res, next) => {
  try {
    const { search, categoryId, materialType, status, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (categoryId) query.categoryId = categoryId ;
    if (materialType) query.materialType = materialType ;
    if (status) query.status = status ;

    if (search) {
      query.$or = [
        { name: { $regex: search , $options: 'i' } },
        { materialCode: { $regex: search , $options: 'i' } },
      ];
    }

    const [rawMaterials, total] = await Promise.all([
      RawMaterial.find(query)
        .populate('categoryId')
        .populate('baseUnitId')
        .populate('purchaseUnitId')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      RawMaterial.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        rawMaterials: rawMaterials.map((material) => ({ ...material, id: material.id || material._id })),
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getRawMaterialById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rawMaterial = await RawMaterial.findOne({ $or: [{ _id: id }, { id }] })
      .populate('categoryId')
      .populate('baseUnitId')
      .populate('purchaseUnitId')
      .lean();

    if (!rawMaterial) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Raw material not found' } });
    }

    const supplierMaterials = await SupplierMaterial.find({ rawMaterialId: rawMaterial.id }).populate('supplierId').lean();

    return res.status(200).json({ success: true, data: { ...rawMaterial, supplierMaterials } });
  } catch (error) {
    next(error);
  }
};

exports.createRawMaterial = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can create raw materials' } });
    }

    const { materialCode, name, categoryId, description, materialType, baseUnitId, purchaseUnitId, conversionFactor, reorderLevel, minPurchaseQuantity, estimatedPrice, storageInstructions } = req.body;

    if (!materialCode || !name || !baseUnitId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Material code, name, and base unit are required' } });
    }

    const existing = await RawMaterial.findOne({ materialCode });
    if (existing) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Material code must be unique' } });
    }

    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const rawMaterial = await RawMaterial.create({
      materialCode,
      name,
      categoryId: categoryId || null,
      description,
      materialType: materialType ? (materialType ) : 'CHEMICAL',
      baseUnitId,
      purchaseUnitId: purchaseUnitId || null,
      conversionFactor: conversionFactor ? parseFloat(conversionFactor) : 1.0,
      reorderLevel: reorderLevel ? parseInt(reorderLevel, 10) : 100,
      minPurchaseQuantity: minPurchaseQuantity ? parseFloat(minPurchaseQuantity) : 1.0,
      estimatedPrice: estimatedPrice ? parseFloat(estimatedPrice) : 0,
      storageInstructions,
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Raw material created successfully', data: rawMaterial });
  } catch (error) {
    next(error);
  }
};

exports.getRawMaterialCategories = async (req, res, next) => {
  try {
    const categories = await RawMaterialCategory.find().sort({ name: 1 }).lean();
    return res.status(200).json({ success: true, data: { categories } });
  } catch (error) {
    next(error);
  }
};

exports.createRawMaterialCategory = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden' } });
    }
    const { name, code, description } = req.body;
    const company = await Company.findOne();
    const category = await RawMaterialCategory.create({ name, code, description, companyId: company?.id });
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

exports.assignSupplierMaterial = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden' } });
    }
    const { supplierId, rawMaterialId, supplierMaterialCode, quotedPrice, minOrderQuantity, leadTimeDays, isPreferred, notes } = req.body;

    const mapping = await SupplierMaterial.findOneAndUpdate(
      { supplierId, rawMaterialId },
      {
        $set: {
          supplierMaterialCode,
          quotedPrice: quotedPrice ? parseFloat(quotedPrice) : 0,
          minOrderQuantity: minOrderQuantity ? parseFloat(minOrderQuantity) : 1,
          leadTimeDays: leadTimeDays ? parseInt(leadTimeDays, 10) : 3,
          isPreferred: isPreferred || false,
          notes,
        },
      },
      { upsert: true, new: true }
    ).populate('supplierId').populate('rawMaterialId');

    return res.status(200).json({ success: true, message: 'Supplier assigned to material successfully', data: mapping });
  } catch (error) {
    next(error);
  }
};
