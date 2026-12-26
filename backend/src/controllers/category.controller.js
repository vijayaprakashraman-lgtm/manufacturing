const { Request, Response, NextFunction } = require('express');
const { ProductCategory, Company, AuditLog } = require('../models');

exports.getCategories = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search , $options: 'i' } },
        { code: { $regex: search , $options: 'i' } },
      ];
    }

    if (status !== undefined) {
      query.isActive = status === 'true' || status === 'active';
    }

    const categories = await ProductCategory.find(query).sort({ name: 1 }).lean();

    return res.status(200).json({
      success: true,
      data: { categories: categories.map((category) => ({ ...category, id: category.id || category._id })) },
    });
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can create product categories' } });
    }

    const { name, code, description } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Name and code are required' } });
    }

    const existing = await ProductCategory.findOne({ code });
    if (existing) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Category code must be unique' } });
    }

    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const category = await ProductCategory.create({
      name,
      code,
      description,
      companyId,
    });

    await AuditLog.create({
      userId: req.user.userId,
      action: 'CREATE_PRODUCT_CATEGORY',
      entity: 'ProductCategory',
      entityId: category.id,
      details: `Created category ${category.name} (${category.code})`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(201).json({ success: true, message: 'Category created successfully', data: category });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can update categories' } });
    }

    const { id } = req.params;
    const { name, code, description, isActive } = req.body;

    const category = await ProductCategory.findOne({ $or: [{ _id: id }, { id }] });
    if (!category) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Category not found' } });
    }

    const updated = await ProductCategory.findOneAndUpdate(
      { _id: category.id },
      {
        $set: {
          ...(name && { name }),
          ...(code && { code }),
          ...(description !== undefined && { description }),
          ...(isActive !== undefined && { isActive }),
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Category updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};
