const { Request, Response, NextFunction } = require('express');
const { QualityInspectionTemplate, QualityInspection, NonConformance, Company, InspectionStage, InspectionStatus, InspectionOutcome, NCStatus } = require('../models');

exports.getTemplates = async (req, res, next) => {
  try {
    const templates = await QualityInspectionTemplate.find()
      .populate('createdById', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { templates } });
  } catch (error) {
    next(error);
  }
};

exports.createTemplate = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can create QC templates' } });
    }

    const { templateName, inspectionStage, description } = req.body;
    if (!templateName) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Template name is required' } });
    }

    const company = await Company.findOne();

    const template = await QualityInspectionTemplate.create({
      templateName,
      inspectionStage: inspectionStage ? (inspectionStage ) : 'RAW_MATERIAL',
      description,
      createdById: req.user.userId,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'QC template created successfully', data: template });
  } catch (error) {
    next(error);
  }
};

exports.getInspections = async (req, res, next) => {
  try {
    const { stage, status, locationId, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (stage) query.stage = stage ;
    if (status) query.status = status ;

    if (locationId) {
      query.locationId = locationId ;
    } else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    const [inspections, total] = await Promise.all([
      QualityInspection.find(query)
        .populate('templateId', 'templateName')
        .populate('locationId', 'name')
        .populate('batchId', 'batchNumber')
        .populate('reviewerId', 'fullName')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      QualityInspection.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        inspections,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createInspection = async (req, res, next) => {
  try {
    const { stage, templateId, goodsReceiptId, batchId, locationId, sampleQuantity, notes } = req.body;

    if (!stage || !templateId || !locationId || !sampleQuantity) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Stage, template, location, and sample quantity are required' } });
    }

    const count = await QualityInspection.countDocuments();
    const inspectionNumber = `QC-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const inspection = await QualityInspection.create({
      inspectionNumber,
      stage: stage ,
      templateId,
      goodsReceiptId: goodsReceiptId || null,
      batchId: batchId || null,
      locationId,
      sampleQuantity: parseFloat(sampleQuantity),
      outcome: 'ON_HOLD',
      status: 'SUBMITTED',
      notes,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Inspection record created and placed on hold', data: inspection });
  } catch (error) {
    next(error);
  }
};

exports.approveInspection = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'BRANCH_MANAGER') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Unauthorized to approve inspections' } });
    }

    const { id } = req.params;
    const { outcome, notes } = req.body;

    const inspection = await QualityInspection.findOne({ $or: [{ _id: id }, { id }] });
    if (!inspection) return res.status(404).json({ success: false, error: { code: 404, message: 'Inspection not found' } });

    const finalOutcome = outcome ? outcome : 'PASS';
    const finalStatus = finalOutcome === 'PASS' ? 'APPROVED' : 'REJECTED';

    const updated = await QualityInspection.findOneAndUpdate(
      { _id: inspection.id },
      {
        $set: {
          outcome: finalOutcome,
          status: finalStatus,
          reviewerId: req.user.userId,
          notes: notes || inspection.notes,
        },
      },
      { new: true }
    );

    // If inspection failed, place associated batch on QUALITY_HOLD so failed stock is not treated as available saleable stock
    if (finalOutcome === 'FAIL' || finalOutcome === 'REJECT' || finalOutcome === 'REWORK' || finalOutcome === 'QUARANTINE') {
      if (inspection.batchId) {
        const { ProductionBatchModel } = require('../models');
        await ProductionBatchModel.updateOne({ _id: inspection.batchId }, { status: 'QUALITY_HOLD' });
      }
    }

    return res.status(200).json({ success: true, message: `Inspection reviewed with outcome: ${finalOutcome}`, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.getNonConformances = async (req, res, next) => {
  try {
    const nonConformances = await NonConformance.find()
      .populate('locationId', 'name')
      .populate('reportedById', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { nonConformances } });
  } catch (error) {
    next(error);
  }
};

exports.createNonConformance = async (req, res, next) => {
  try {
    const { inspectionId, locationId, category, description, severity, containmentAction, rootCause, correctiveAction, targetDate } = req.body;

    if (!locationId || !category || !description) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location, category, and description are required' } });
    }

    const count = await NonConformance.countDocuments();
    const ncNumber = `NC-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const nc = await NonConformance.create({
      ncNumber,
      inspectionId: inspectionId || null,
      locationId,
      category,
      description,
      severity: severity || 'MEDIUM',
      reportedById: req.user?.userId,
      containmentAction,
      rootCause,
      correctiveAction,
      targetDate: targetDate ? new Date(targetDate) : null,
      status: 'OPEN',
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Non-conformance (CAPA) case recorded successfully', data: nc });
  } catch (error) {
    next(error);
  }
};
