const mongoose = require('mongoose');
const { Schema, Document, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const PackingOrderStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  SCHEDULED: 'SCHEDULED',
  MATERIAL_ISSUED: 'MATERIAL_ISSUED',
  IN_PROGRESS: 'IN_PROGRESS',
  PAUSED: 'PAUSED',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};
exports.PackingOrderStatus = PackingOrderStatus;

const PackingBatchStatus = {
  PLANNED: 'PLANNED',
  MATERIAL_ISSUED: 'MATERIAL_ISSUED',
  IN_PROGRESS: 'IN_PROGRESS',
  PAUSED: 'PAUSED',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};
exports.PackingBatchStatus = PackingBatchStatus;

const DispatchStatus = {
  DRAFT: 'DRAFT',
  PICKING: 'PICKING',
  PACKING: 'PACKING',
  READY_FOR_DISPATCH: 'READY_FOR_DISPATCH',
  DISPATCHED: 'DISPATCHED',
  CANCELLED: 'CANCELLED'
};
exports.DispatchStatus = DispatchStatus;



const PackagingConfigurationSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    configCode: { type: String, required: true, unique: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    description: { type: String, default: null },
    primaryMaterialId: { type: String, default: null },
    secondaryMaterialId: { type: String, default: null },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    quantityPerPackage: { type: Number, default: 1.0 },
    packagesPerCarton: { type: Number, default: 1.0 },
    isActive: { type: Boolean, default: true },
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



const PackingOrderSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    orderNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    configurationId: { type: String, ref: 'PackagingConfiguration', required: true },
    plannedQuantity: { type: Number, required: true },
    packageCount: { type: Number, required: true },
    plannedStartDate: { type: Date, default: Date.now },
    expectedCompletionDate: { type: Date, default: null },
    createdById: { type: String, ref: 'User', default: null },
    status: { type: String, enum: Object.values(PackingOrderStatus), default: 'DRAFT' },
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



const PackingBatchSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    batchNumber: { type: String, required: true, unique: true },
    packingOrderId: { type: String, ref: 'PackingOrder', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    plannedQty: { type: Number, required: true },
    actualQty: { type: Number, default: 0.0 },
    supervisorId: { type: String, ref: 'Employee', default: null },
    status: { type: String, enum: Object.values(PackingBatchStatus), default: 'PLANNED' },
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



const PackagingCartonSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    cartonNumber: { type: String, required: true, unique: true },
    packingBatchId: { type: String, ref: 'PackingBatch', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    packageCount: { type: Number, required: true },
    quantity: { type: Number, required: true },
    locationId: { type: String, ref: 'Location', required: true },
    status: { type: String, default: 'PACKED' },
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



const PackagingPalletSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    palletNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    status: { type: String, default: 'ACTIVE' },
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



const DispatchPreparationSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    dispatchNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    destinationType: { type: String, default: 'EXTERNAL' },
    destinationDetails: { type: String, default: null },
    requestedDispatchDate: { type: Date, default: Date.now },
    status: { type: String, enum: Object.values(DispatchStatus), default: 'DRAFT' },
    notes: { type: String, default: null },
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



const DispatchPreparationItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    dispatchId: { type: String, ref: 'DispatchPreparation', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    quantity: { type: Number, required: true },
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

const PackagingConfiguration = mongoose.models.PackagingConfiguration || mongoose.model('PackagingConfiguration', PackagingConfigurationSchema, 'packaging_configurations');
exports.PackagingConfiguration = PackagingConfiguration;
const PackingOrder = mongoose.models.PackingOrder || mongoose.model('PackingOrder', PackingOrderSchema, 'packing_orders');
exports.PackingOrder = PackingOrder;
const PackingBatch = mongoose.models.PackingBatch || mongoose.model('PackingBatch', PackingBatchSchema, 'packing_batches');
exports.PackingBatch = PackingBatch;
const PackagingCarton = mongoose.models.PackagingCarton || mongoose.model('PackagingCarton', PackagingCartonSchema, 'packaging_cartons');
exports.PackagingCarton = PackagingCarton;
const PackagingPallet = mongoose.models.PackagingPallet || mongoose.model('PackagingPallet', PackagingPalletSchema, 'packaging_pallets');
exports.PackagingPallet = PackagingPallet;
const DispatchPreparation = mongoose.models.DispatchPreparation || mongoose.model('DispatchPreparation', DispatchPreparationSchema, 'dispatch_preparations');
exports.DispatchPreparation = DispatchPreparation;
const DispatchPreparationItem = mongoose.models.DispatchPreparationItem || mongoose.model('DispatchPreparationItem', DispatchPreparationItemSchema, 'dispatch_preparation_items');
exports.DispatchPreparationItem = DispatchPreparationItem;
