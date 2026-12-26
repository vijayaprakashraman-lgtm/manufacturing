const mongoose = require('mongoose');
const { Schema, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const MaterialType = {
  CHEMICAL: 'CHEMICAL',
  OIL_OR_FAT: 'OIL_OR_FAT',
  FRAGRANCE: 'FRAGRANCE',
  COLOUR_OR_ADDITIVE: 'COLOUR_OR_ADDITIVE',
  PACKAGING: 'PACKAGING',
  OTHER: 'OTHER'
};
exports.MaterialType = MaterialType;



const SupplierCategorySchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    description: { type: String, default: null },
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



const SupplierSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    supplierId: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    contactPerson: { type: String, default: null },
    mobileNumber: { type: String, default: null },
    email: { type: String, default: null },
    address: { type: String, default: null },
    city: { type: String, default: null },
    state: { type: String, default: null },
    postalCode: { type: String, default: null },
    country: { type: String, default: null },
    gstin: { type: String, default: null },
    categoryId: { type: String, ref: 'SupplierCategory', default: null },
    paymentTerms: { type: String, default: null },
    creditLimit: { type: Number, default: null },
    bankDetails: { type: String, default: null },
    notes: { type: String, default: null },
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



const RawMaterialCategorySchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    description: { type: String, default: null },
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



const RawMaterialSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    materialCode: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    categoryId: { type: String, ref: 'RawMaterialCategory', default: null },
    description: { type: String, default: null },
    materialType: { type: String, enum: Object.values(MaterialType), default: 'CHEMICAL' },
    baseUnitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    purchaseUnitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    conversionFactor: { type: Number, default: 1.0 },
    reorderLevel: { type: Number, default: 100 },
    minPurchaseQuantity: { type: Number, default: 1.0 },
    estimatedPrice: { type: Number, default: 0.0 },
    storageInstructions: { type: String, default: null },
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

RawMaterialSchema.index({ categoryId: 1 });



const SupplierMaterialSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    supplierId: { type: String, ref: 'Supplier', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', required: true },
    supplierMaterialCode: { type: String, default: null },
    quotedPrice: { type: Number, default: 0.0 },
    minOrderQuantity: { type: Number, default: 1.0 },
    leadTimeDays: { type: Number, default: 3 },
    isPreferred: { type: Boolean, default: false },
    notes: { type: String, default: null },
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

SupplierMaterialSchema.index({ supplierId: 1, rawMaterialId: 1 }, { unique: true });

const SupplierCategory = mongoose.models.SupplierCategory || mongoose.model('SupplierCategory', SupplierCategorySchema, 'supplier_categories');
exports.SupplierCategory = SupplierCategory;
const Supplier = mongoose.models.Supplier || mongoose.model('Supplier', SupplierSchema, 'suppliers');
exports.Supplier = Supplier;
const RawMaterialCategory = mongoose.models.RawMaterialCategory || mongoose.model('RawMaterialCategory', RawMaterialCategorySchema, 'raw_material_categories');
exports.RawMaterialCategory = RawMaterialCategory;
const RawMaterial = mongoose.models.RawMaterial || mongoose.model('RawMaterial', RawMaterialSchema, 'raw_materials');
exports.RawMaterial = RawMaterial;
const SupplierMaterial = mongoose.models.SupplierMaterial || mongoose.model('SupplierMaterial', SupplierMaterialSchema, 'supplier_materials');
exports.SupplierMaterial = SupplierMaterial;
