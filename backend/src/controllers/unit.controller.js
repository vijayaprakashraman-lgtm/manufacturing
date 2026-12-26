const { Request, Response, NextFunction } = require('express');
const { UnitOfMeasurement, Company } = require('../models');

exports.getUnits = async (req, res, next) => {
  try {
    const units = await UnitOfMeasurement.find().sort({ name: 1 }).lean();
    return res.status(200).json({
      success: true,
      data: { units: units.map((unit) => ({ ...unit, id: unit.id || unit._id })) },
    });
  } catch (error) {
    next(error);
  }
};

exports.createUnit = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can create units' } });
    }

    const { name, symbol, category, conversionFactor } = req.body;
    if (!name || !symbol || !category) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Name, symbol, and category are required' } });
    }

    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const unit = await UnitOfMeasurement.create({
      name,
      symbol,
      category,
      conversionFactor: conversionFactor ? parseFloat(conversionFactor) : 1.0,
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Unit created successfully', data: unit });
  } catch (error) {
    next(error);
  }
};
