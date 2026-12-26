const mongoose = require('mongoose');
const { Schema, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const ItemType = {
  RAW_MATERIAL: 'RAW_MATERIAL',
  FINISHED_GOOD: 'FINISHED_GOOD',
  PACKAGING: 'PACKAGING',
  WIP: 'WIP'
};
exports.ItemType = ItemType;

const TransactionType = {
  OPENING_STOCK: 'OPENING_STOCK',
  PURCHASE_RECEIPT: 'PURCHASE_RECEIPT',
  PRODUCTION_OUTPUT: 'PRODUCTION_OUTPUT',
  PRODUCTION_CONSUMPTION: 'PRODUCTION_CONSUMPTION',
  SALES_ISSUE: 'SALES_ISSUE',
  SALES_RETURN: 'SALES_RETURN',
  STOCK_TRANSFER_OUT: 'STOCK_TRANSFER_OUT',
  STOCK_TRANSFER_IN: 'STOCK_TRANSFER_IN',
  STOCK_ADJUSTMENT_IN: 'STOCK_ADJUSTMENT_IN',
  STOCK_ADJUSTMENT_OUT: 'STOCK_ADJUSTMENT_OUT',
  DAMAGE: 'DAMAGE',
  REJECTION: 'REJECTION',
  WIP_MOVEMENT: 'WIP_MOVEMENT',
  REVERSAL: 'REVERSAL'
};
exports.TransactionType = TransactionType;

const TransferStatus = {
  DRAFT: 'DRAFT',
  PENDING_OWNER_APPROVAL: 'PENDING_OWNER_APPROVAL',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  DISPATCHED: 'DISPATCHED',
  PARTIALLY_RECEIVED: 'PARTIALLY_RECEIVED',
  RECEIVED: 'RECEIVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED'
};
exports.TransferStatus = TransferStatus;

const AdjustmentStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};
exports.AdjustmentStatus = AdjustmentStatus;

const BatchStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  BLOCKED: 'BLOCKED'
};
exports.BatchStatus = BatchStatus;



const InventorySchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    locationId: { type: String, ref: 'Location', required: true },
    productId: { type: String, ref: 'Product', required: true },
    quantity: { type: Number, default: 0.0 },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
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

InventorySchema.index({ locationId: 1, productId: 1 }, { unique: true });



const InventoryBalanceSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    locationId: { type: String, ref: 'Location', required: true },
    itemType: { type: String, enum: Object.values(ItemType), required: true },
    itemId: { type: String, required: true },
    batchId: { type: String, ref: 'InventoryBatch', default: null },
    availableQuantity: { type: Number, default: 0.0 },
    inTransitQuantity: { type: Number, default: 0.0 },
    usableQuantity: { type: Number, default: 0.0 },
    reservedQuantity: { type: Number, default: 0.0 },
    qualityHoldQuantity: { type: Number, default: 0.0 },
    damagedQuantity: { type: Number, default: 0.0 },
    rejectedQuantity: { type: Number, default: 0.0 },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    lastMovementDate: { type: Date, default: Date.now },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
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

InventoryBalanceSchema.index({ locationId: 1, itemType: 1, itemId: 1, batchId: 1 }, { unique: true });
InventoryBalanceSchema.index({ locationId: 1 });
InventoryBalanceSchema.index({ itemId: 1 });



const InventoryTransactionSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    transactionNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    itemType: { type: String, enum: Object.values(ItemType), required: true },
    itemId: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    transactionType: { type: String, enum: Object.values(TransactionType), required: true },
    referenceDocType: { type: String, default: null },
    referenceDocId: { type: String, default: null },
    batchId: { type: String, ref: 'InventoryBatch', default: null },
    transactionDate: { type: Date, default: Date.now },
    createdById: { type: String, ref: 'User', default: null },
    notes: { type: String, default: null },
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

InventoryTransactionSchema.index({ locationId: 1 });
InventoryTransactionSchema.index({ itemId: 1 });



const InventoryBatchSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    batchNumber: { type: String, required: true, unique: true },
    itemType: { type: String, enum: Object.values(ItemType), required: true },
    itemId: { type: String, required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', default: null },
    productId: { type: String, ref: 'Product', default: null },
    locationId: { type: String, ref: 'Location', required: true },
    manufacturingDate: { type: Date, default: Date.now },
    expiryDate: { type: Date, default: null },
    supplierBatchRef: { type: String, default: null },
    initialQuantity: { type: Number, required: true },
    availableQuantity: { type: Number, required: true },
    status: { type: String, enum: Object.values(BatchStatus), default: 'ACTIVE' },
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

InventoryBatchSchema.index({ itemId: 1 });



const StockTransferSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    transferNumber: { type: String, required: true, unique: true },
    sourceLocationId: { type: String, ref: 'Location', required: true },
    destLocationId: { type: String, ref: 'Location', required: true },
    status: { type: String, enum: Object.values(TransferStatus), default: 'DRAFT' },
    requestedById: { type: String, ref: 'User', default: null },
    approvedById: { type: String, ref: 'User', default: null },
    dispatchedById: { type: String, ref: 'User', default: null },
    dispatchedAt: { type: Date, default: null },
    receivedById: { type: String, ref: 'User', default: null },
    receivedAt: { type: Date, default: null },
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



const StockTransferItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    transferId: { type: String, ref: 'StockTransfer', required: true },
    itemType: { type: String, enum: Object.values(ItemType), required: true },
    itemId: { type: String, required: true },
    requestedQty: { type: Number, required: true },
    dispatchedQty: { type: Number, default: 0.0 },
    receivedQty: { type: Number, default: 0.0 },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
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



const StockAdjustmentSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    adjustmentNo: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    status: { type: String, enum: Object.values(AdjustmentStatus), default: 'DRAFT' },
    reason: { type: String, default: 'PHYSICAL_CORRECTION' },
    requestedById: { type: String, ref: 'User', default: null },
    approvedById: { type: String, ref: 'User', default: null },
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



const StockAdjustmentItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    adjustmentId: { type: String, ref: 'StockAdjustment', required: true },
    itemType: { type: String, enum: Object.values(ItemType), required: true },
    itemId: { type: String, required: true },
    systemQty: { type: Number, required: true },
    countedQty: { type: Number, required: true },
    differenceQty: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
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

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema, 'inventories');
exports.Inventory = Inventory;
const InventoryBalance = mongoose.models.InventoryBalance || mongoose.model('InventoryBalance', InventoryBalanceSchema, 'inventory_balances');
exports.InventoryBalance = InventoryBalance;
const InventoryTransaction = mongoose.models.InventoryTransaction || mongoose.model('InventoryTransaction', InventoryTransactionSchema, 'inventory_transactions');
exports.InventoryTransaction = InventoryTransaction;
const InventoryBatch = mongoose.models.InventoryBatch || mongoose.model('InventoryBatch', InventoryBatchSchema, 'inventory_batches');
exports.InventoryBatch = InventoryBatch;
const StockTransfer = mongoose.models.StockTransfer || mongoose.model('StockTransfer', StockTransferSchema, 'stock_transfers');
exports.StockTransfer = StockTransfer;
const StockTransferItem = mongoose.models.StockTransferItem || mongoose.model('StockTransferItem', StockTransferItemSchema, 'stock_transfer_items');
exports.StockTransferItem = StockTransferItem;
const StockAdjustment = mongoose.models.StockAdjustment || mongoose.model('StockAdjustment', StockAdjustmentSchema, 'stock_adjustments');
exports.StockAdjustment = StockAdjustment;
const StockAdjustmentItem = mongoose.models.StockAdjustmentItem || mongoose.model('StockAdjustmentItem', StockAdjustmentItemSchema, 'stock_adjustment_items');
exports.StockAdjustmentItem = StockAdjustmentItem;
