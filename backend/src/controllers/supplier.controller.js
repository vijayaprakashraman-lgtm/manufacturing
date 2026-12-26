const { Request, Response, NextFunction } = require('express');
const { Supplier, SupplierCategory, SupplierMaterial, Purchase, Company } = require('../models');

exports.getSuppliers = async (req, res, next) => {
  try {
    const { search, categoryId, status, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (categoryId) query.categoryId = categoryId ;
    if (status) query.status = status ;

    if (search) {
      query.$or = [
        { name: { $regex: search , $options: 'i' } },
        { code: { $regex: search , $options: 'i' } },
        { contactPerson: { $regex: search , $options: 'i' } },
        { email: { $regex: search , $options: 'i' } },
      ];
    }

    const [suppliers, total] = await Promise.all([
      Supplier.find(query)
        .populate('categoryId')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      Supplier.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        // The UI uses `id` for option values; lean docs only expose `_id`.
        suppliers: suppliers.map((supplier) => ({ ...supplier, id: supplier.id || supplier._id })),
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getSupplierById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.findOne({ $or: [{ _id: id }, { id }] }).populate('categoryId').lean();

    if (!supplier) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Supplier not found' } });
    }

    const [supplierMaterials, purchases] = await Promise.all([
      SupplierMaterial.find({ supplierId: supplier.id }).populate('rawMaterialId').lean(),
      Purchase.find({ supplierId: supplier.id }).populate('locationId').sort({ createdAt: -1 }).lean(),
    ]);

    return res.status(200).json({ success: true, data: { ...supplier, supplierMaterials, purchases } });
  } catch (error) {
    next(error);
  }
};

exports.createSupplier = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can create suppliers' } });
    }

    const { name, code, contactPerson, mobileNumber, email, address, city, state, postalCode, country, gstin, categoryId, paymentTerms, creditLimit, notes } = req.body;

    if (!name || !code) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Supplier name and code are required' } });
    }

    const existing = await Supplier.findOne({ code });
    if (existing) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Supplier code must be unique' } });
    }

    const count = await Supplier.countDocuments();
    const supplierId = `SUP-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
    const company = await Company.findOne();

    const supplier = await Supplier.create({
      supplierId,
      code,
      name,
      contactPerson,
      mobileNumber,
      email,
      address,
      city,
      state,
      postalCode,
      country,
      gstin,
      categoryId: categoryId || null,
      paymentTerms,
      creditLimit: creditLimit ? parseFloat(creditLimit) : null,
      notes,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Supplier created successfully', data: supplier });
  } catch (error) {
    next(error);
  }
};

exports.getSupplierCategories = async (req, res, next) => {
  try {
    const categories = await SupplierCategory.find().sort({ name: 1 }).lean();
    return res.status(200).json({ success: true, data: { categories } });
  } catch (error) {
    next(error);
  }
};

exports.createSupplierCategory = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden' } });
    }
    const { name, code, description } = req.body;
    const company = await Company.findOne();
    const category = await SupplierCategory.create({ name, code, description, companyId: company?.id });
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};
