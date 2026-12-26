const mongoose = require('mongoose');
const { Schema, Document, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const InspectionStage = {
  RAW_MATERIAL: 'RAW_MATERIAL',
  IN_PROCESS: 'IN_PROCESS',
  FINISHED_GOODS: 'FINISHED_GOODS'
};
exports.InspectionStage = InspectionStage;

const InspectionStatus = {
  DRAFT: 'DRAFT',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CONDITIONAL_ACCEPTANCE: 'CONDITIONAL_ACCEPTANCE',
  ON_HOLD: 'ON_HOLD',
  RETEST_REQUIRED: 'RETEST_REQUIRED',
  CANCELLED: 'CANCELLED'
};
exports.InspectionStatus = InspectionStatus;

const InspectionOutcome = {
  PASS: 'PASS',
  CONDITIONAL_ACCEPTANCE: 'CONDITIONAL_ACCEPTANCE',
  FAIL: 'FAIL',
  ON_HOLD: 'ON_HOLD',
  REQUIRES_RETEST: 'REQUIRES_RETEST'
};
exports.InspectionOutcome = InspectionOutcome;

const NCStatus = {
  OPEN: 'OPEN',
  UNDER_REVIEW: 'UNDER_REVIEW',
  ACTION_ASSIGNED: 'ACTION_ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  VERIFICATION_PENDING: 'VERIFICATION_PENDING',
  CLOSED: 'CLOSED',
  REOPENED: 'REOPENED'
};
exports.NCStatus = NCStatus;



const QualityInspectionTemplateSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    templateName: { type: String, required: true },
    inspectionStage: { type: String, enum: Object.values(InspectionStage), default: 'RAW_MATERIAL' },
    description: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    createdById: { type: String, ref: 'User', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);



const QualityInspectionSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    inspectionNumber: { type: String, required: true, unique: true },
    stage: { type: String, enum: Object.values(InspectionStage), default: 'RAW_MATERIAL' },
    templateId: { type: String, ref: 'QualityInspectionTemplate', required: true },
    goodsReceiptId: { type: String, default: null },
    batchId: { type: String, ref: 'ProductionBatchModel', default: null },
    locationId: { type: String, ref: 'Location', required: true },
    sampleQuantity: { type: Number, required: true },
    inspectorId: { type: String, ref: 'Employee', default: null },
    reviewerId: { type: String, ref: 'User', default: null },
    outcome: { type: String, enum: Object.values(InspectionOutcome), default: 'ON_HOLD' },
    status: { type: String, enum: Object.values(InspectionStatus), default: 'DRAFT' },
    notes: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

QualityInspectionSchema.index({ status: 1 });



const NonConformanceSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    ncNumber: { type: String, required: true, unique: true },
    inspectionId: { type: String, ref: 'QualityInspection', default: null },
    locationId: { type: String, ref: 'Location', required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    severity: { type: String, default: 'MEDIUM' },
    reportedById: { type: String, ref: 'User', default: null },
    status: { type: String, enum: Object.values(NCStatus), default: 'OPEN' },
    containmentAction: { type: String, default: null },
    rootCause: { type: String, default: null },
    correctiveAction: { type: String, default: null },
    targetDate: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

const QualityInspectionTemplate = mongoose.models.QualityInspectionTemplate || mongoose.model('QualityInspectionTemplate', QualityInspectionTemplateSchema, 'quality_inspection_templates');
exports.QualityInspectionTemplate = QualityInspectionTemplate;
const QualityInspection = mongoose.models.QualityInspection || mongoose.model('QualityInspection', QualityInspectionSchema, 'quality_inspections');
exports.QualityInspection = QualityInspection;
const NonConformance = mongoose.models.NonConformance || mongoose.model('NonConformance', NonConformanceSchema, 'non_conformances');
exports.NonConformance = NonConformance;
