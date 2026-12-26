const mongoose = require('mongoose');
const { Schema } = mongoose;
const { randomUUID } = require('crypto');

const BOMStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  INACTIVE: 'INACTIVE',
};
exports.BOMStatus = BOMStatus;

const BillOfMaterialSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    bomCode: { type: String, required: true, unique: true },
    bomName: { type: String, required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    versionNumber: { type: Number, default: 1 },
    outputQuantity: { type: Number, required: true },
    outputUnitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    batchSize: { type: Number, default: 100.0 },
    effectiveFrom: { type: Date, default: Date.now },
    effectiveUntil: { type: Date, default: null },
    status: { type: String, enum: Object.values(BOMStatus), default: BOMStatus.DRAFT },
    createdById: { type: String, ref: 'User', default: null },
    approvedById: { type: String, ref: 'User', default: null },
    approvalDate: { type: Date, default: null },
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

BillOfMaterialSchema.index({ productId: 1 });
BillOfMaterialSchema.index({ status: 1 });

const BOMItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    bomId: { type: String, ref: 'BillOfMaterial', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', required: true },
    requiredQuantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    sequenceNumber: { type: Number, default: 1 },
    wastagePercentage: { type: Number, default: 0.0 },
    notes: { type: String, default: null },
    isMandatory: { type: String, default: 'true' },
  },
  {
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

const BOMApprovalHistorySchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    bomId: { type: String, ref: 'BillOfMaterial', required: true },
    action: { type: String, required: true },
    userId: { type: String, ref: 'User', default: null },
    comments: { type: String, default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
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

const BillOfMaterial = mongoose.models.BillOfMaterial || mongoose.model('BillOfMaterial', BillOfMaterialSchema, 'bills_of_material');
exports.BillOfMaterial = BillOfMaterial;

const BOMItem = mongoose.models.BOMItem || mongoose.model('BOMItem', BOMItemSchema, 'bom_items');
exports.BOMItem = BOMItem;

const BOMApprovalHistory = mongoose.models.BOMApprovalHistory || mongoose.model('BOMApprovalHistory', BOMApprovalHistorySchema, 'bom_approval_histories');
exports.BOMApprovalHistory = BOMApprovalHistory;
