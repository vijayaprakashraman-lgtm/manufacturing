const mongoose = require('mongoose');
const { Schema, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const PurchaseStatus = {
  DRAFT: 'DRAFT',
  ORDERED: 'ORDERED',
  PARTIALLY_RECEIVED: 'PARTIALLY_RECEIVED',
  RECEIVED: 'RECEIVED',
  CANCELLED: 'CANCELLED'
};
exports.PurchaseStatus = PurchaseStatus;



const PurchaseSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    purchaseNumber: { type: String, required: true, unique: true },
    supplierId: { type: String, ref: 'Supplier', required: true },
    purchaseDate: { type: Date, default: Date.now },
    expectedDeliveryDate: { type: Date, default: null },
    locationId: { type: String, ref: 'Location', required: true },
    supplierReference: { type: String, default: null },
    subTotal: { type: Number, default: 0.0 },
    taxTotal: { type: Number, default: 0.0 },
    grandTotal: { type: Number, default: 0.0 },
    notes: { type: String, default: null },
    createdById: { type: String, ref: 'User', default: null },
    status: { type: String, enum: Object.values(PurchaseStatus), default: 'DRAFT' },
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

PurchaseSchema.index({ supplierId: 1 });
PurchaseSchema.index({ status: 1 });



const PurchaseItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    purchaseId: { type: String, ref: 'Purchase', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', required: true },
    orderedQuantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    unitPrice: { type: Number, required: true },
    discount: { type: Number, default: 0.0 },
    taxRate: { type: Number, default: 0.0 },
    lineTotal: { type: Number, required: true },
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



const GoodsReceiptSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    receiptNumber: { type: String, required: true, unique: true },
    purchaseId: { type: String, ref: 'Purchase', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    receiptDate: { type: Date, default: Date.now },
    receivedById: { type: String, ref: 'User', default: null },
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



const GoodsReceiptItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    goodsReceiptId: { type: String, ref: 'GoodsReceipt', required: true },
    purchaseItemId: { type: String, ref: 'PurchaseItem', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', required: true },
    orderedQuantity: { type: Number, required: true },
    receivedQuantity: { type: Number, required: true },
    acceptedQuantity: { type: Number, required: true },
    rejectedQuantity: { type: Number, required: true },
    rejectionReason: { type: String, default: null },
    batchNumber: { type: String, default: null },
    expiryDate: { type: Date, default: null },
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

const Purchase = mongoose.models.Purchase || mongoose.model('Purchase', PurchaseSchema, 'purchases');
exports.Purchase = Purchase;
const PurchaseItem = mongoose.models.PurchaseItem || mongoose.model('PurchaseItem', PurchaseItemSchema, 'purchase_items');
exports.PurchaseItem = PurchaseItem;
const GoodsReceipt = mongoose.models.GoodsReceipt || mongoose.model('GoodsReceipt', GoodsReceiptSchema, 'goods_receipts');
exports.GoodsReceipt = GoodsReceipt;
const GoodsReceiptItem = mongoose.models.GoodsReceiptItem || mongoose.model('GoodsReceiptItem', GoodsReceiptItemSchema, 'goods_receipt_items');
exports.GoodsReceiptItem = GoodsReceiptItem;
