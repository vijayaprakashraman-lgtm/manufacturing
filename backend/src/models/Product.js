const mongoose = require('mongoose');
const { Schema, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const ProductType = {
  FINISHED_GOOD: 'FINISHED_GOOD',
  SEMI_FINISHED_GOOD: 'SEMI_FINISHED_GOOD',
  RAW_MATERIAL: 'RAW_MATERIAL'
};
exports.ProductType = ProductType;



const ProductCategorySchema = new Schema(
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



const UnitOfMeasurementSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    name: { type: String, required: true },
    symbol: { type: String, required: true },
    category: { type: String, required: true },
    conversionFactor: { type: Number, default: 1.0 },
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



const ProductSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    categoryId: { type: String, ref: 'ProductCategory', default: null },
    description: { type: String, default: null },
    imageUrl: { type: String, default: null },
    brandName: { type: String, default: null },
    type: { type: String, enum: Object.values(ProductType), default: 'FINISHED_GOOD' },
    baseUnitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    sizeOrWeight: { type: String, default: null },
    packagingType: { type: String, default: null },
    barcode: { type: String, default: null },
    hsnCode: { type: String, default: null },
    gstRate: { type: Number, default: 0.0 },
    standardPrice: { type: Number, default: 0.0 },
    minPrice: { type: Number, default: 0.0 },
    costPrice: { type: Number, default: 0.0 },
    minStockLevel: { type: Number, default: 10 },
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

ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ type: 1 });



const ProductVariantSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    productId: { type: String, ref: 'Product', required: true },
    sku: { type: String, required: true, unique: true },
    variantName: { type: String, required: true },
    sizeOrWeight: { type: String, default: null },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    packagingType: { type: String, default: null },
    barcode: { type: String, default: null },
    sellingPrice: { type: Number, default: 0.0 },
    minSellingPrice: { type: Number, default: 0.0 },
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

ProductVariantSchema.index({ productId: 1 });



const ProductPriceHistorySchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    oldPrice: { type: Number, required: true },
    newPrice: { type: Number, required: true },
    changedById: { type: String, ref: 'User', default: null },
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

const ProductCategory = mongoose.models.ProductCategory || mongoose.model('ProductCategory', ProductCategorySchema, 'product_categories');
exports.ProductCategory = ProductCategory;
const UnitOfMeasurement = mongoose.models.UnitOfMeasurement || mongoose.model('UnitOfMeasurement', UnitOfMeasurementSchema, 'units_of_measurement');
exports.UnitOfMeasurement = UnitOfMeasurement;
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema, 'products');
exports.Product = Product;
const ProductVariant = mongoose.models.ProductVariant || mongoose.model('ProductVariant', ProductVariantSchema, 'product_variants');
exports.ProductVariant = ProductVariant;
const ProductPriceHistory = mongoose.models.ProductPriceHistory || mongoose.model('ProductPriceHistory', ProductPriceHistorySchema, 'product_price_histories');
exports.ProductPriceHistory = ProductPriceHistory;
