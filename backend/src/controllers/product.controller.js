const { Request, Response, NextFunction } = require('express');
const { Product, ProductVariant, ProductPriceHistory, Company, AuditLog, ProductType } = require('../models');

exports.getProducts = async (req, res, next) => {
  try {
    const { search, categoryId, type, status, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    if (categoryId) query.categoryId = categoryId ;
    if (type) query.type = type;
    if (status) query.status = status ;

    if (search) {
      query.$or = [
        { name: { $regex: search , $options: 'i' } },
        { sku: { $regex: search , $options: 'i' } },
        { brandName: { $regex: search , $options: 'i' } },
      ];
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('categoryId')
        .populate('baseUnitId')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      Product.countDocuments(query),
    ]);

    const formattedProducts = products.map((p) => ({
      ...p,
      id: p.id || p._id,
      category: p.categoryId,
      baseUnit: p.baseUnitId,
    }));

    return res.status(200).json({
      success: true,
      data: {
        products: formattedProducts,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum, totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ $or: [{ _id: id }, { id }] })
      .populate('categoryId')
      .populate('baseUnitId')
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Product not found' } });
    }

    const productIdToUse = product.id || product._id;

    const [variants, priceHistories] = await Promise.all([
      ProductVariant.find({ $or: [{ productId: productIdToUse }, { productId: product._id }] }).populate('unitId').lean(),
      ProductPriceHistory.find({ $or: [{ productId: productIdToUse }, { productId: product._id }] }).sort({ createdAt: -1 }).lean(),
    ]);

    const formattedProduct = {
      ...product,
      id: productIdToUse,
      category: product.categoryId,
      baseUnit: product.baseUnitId,
      variants,
      priceHistories,
    };

    return res.status(200).json({ success: true, data: formattedProduct });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'BRANCH_MANAGER') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Unauthorized to create products' } });
    }

    const {
      sku,
      name,
      categoryId,
      description,
      brandName,
      type,
      baseUnitId,
      sizeOrWeight,
      packagingType,
      barcode,
      hsnCode,
      gstRate,
      standardPrice,
      minPrice,
      costPrice,
      minStockLevel,
    } = req.body;

    if (!sku || !name || !categoryId || !baseUnitId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'SKU, name, category, and base unit are required' } });
    }

    const std = parseFloat(standardPrice || 0);
    const min = parseFloat(minPrice || 0);
    if (min > std) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Minimum price cannot exceed standard price' } });
    }

    const existingSku = await Product.findOne({ sku });
    if (existingSku) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Product SKU must be unique' } });
    }

    const company = await Company.findOne();

    const product = await Product.create({
      sku,
      name,
      categoryId,
      description,
      brandName,
      type: type ? (type) : 'FINISHED_GOOD',
      baseUnitId,
      sizeOrWeight,
      packagingType,
      barcode,
      hsnCode,
      gstRate: gstRate ? parseFloat(gstRate) : 0,
      standardPrice: std,
      minPrice: min,
      costPrice: costPrice ? parseFloat(costPrice) : 0,
      minStockLevel: minStockLevel ? parseInt(minStockLevel, 10) : 10,
      companyId: company?.id,
    });

    if (std > 0) {
      await ProductPriceHistory.create({
        productId: product.id,
        oldPrice: 0,
        newPrice: std,
        changedById: req.user.userId,
      });
    }

    await AuditLog.create({
      userId: req.user.userId,
      action: 'CREATE_PRODUCT',
      entity: 'Product',
      entityId: product.id,
      details: `Created product ${product.name} (${product.sku})`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(201).json({ success: true, message: 'Product created successfully', data: product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'BRANCH_MANAGER') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Unauthorized' } });
    }

    const { id } = req.params;
    const {
      name,
      categoryId,
      description,
      brandName,
      type,
      baseUnitId,
      sizeOrWeight,
      packagingType,
      barcode,
      hsnCode,
      gstRate,
      standardPrice,
      minPrice,
      costPrice,
      minStockLevel,
      status,
    } = req.body;

    const product = await Product.findOne({ $or: [{ _id: id }, { id }] });
    if (!product) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Product not found' } });
    }

    const newStd = standardPrice !== undefined ? parseFloat(standardPrice) : Number(product.standardPrice);
    const newMin = minPrice !== undefined ? parseFloat(minPrice) : Number(product.minPrice);

    if (newMin > newStd) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Minimum price cannot exceed standard price' } });
    }

    if (standardPrice !== undefined && parseFloat(standardPrice) !== Number(product.standardPrice)) {
      await ProductPriceHistory.create({
        productId: product.id,
        oldPrice: product.standardPrice,
        newPrice: parseFloat(standardPrice),
        changedById: req.user.userId,
      });
    }

    const updated = await Product.findOneAndUpdate(
      { _id: product.id },
      {
        $set: {
          ...(name && { name }),
          ...(categoryId && { categoryId }),
          ...(description !== undefined && { description }),
          ...(brandName !== undefined && { brandName }),
          ...(type && { type: type }),
          ...(baseUnitId && { baseUnitId }),
          ...(sizeOrWeight !== undefined && { sizeOrWeight }),
          ...(packagingType !== undefined && { packagingType }),
          ...(barcode !== undefined && { barcode }),
          ...(hsnCode !== undefined && { hsnCode }),
          ...(gstRate !== undefined && { gstRate: parseFloat(gstRate) }),
          ...(standardPrice !== undefined && { standardPrice: newStd }),
          ...(minPrice !== undefined && { minPrice: newMin }),
          ...(costPrice !== undefined && { costPrice: parseFloat(costPrice) }),
          ...(minStockLevel !== undefined && { minStockLevel: parseInt(minStockLevel, 10) }),
          ...(status && { status }),
        },
      },
      { new: true }
    ).populate('categoryId').populate('baseUnitId');

    return res.status(200).json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.createVariant = async (req, res, next) => {
  try {
    const { id: productId } = req.params;
    const { sku, variantName, sizeOrWeight, unitId, packagingType, barcode, sellingPrice, minSellingPrice } = req.body;

    if (!sku || !variantName || !sellingPrice) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'SKU, variant name, and selling price are required' } });
    }

    const product = await Product.findOne({ $or: [{ _id: productId }, { id: productId }] });
    if (!product) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Product not found' } });
    }

    const variant = await ProductVariant.create({
      productId,
      sku,
      variantName,
      sizeOrWeight,
      unitId: unitId || null,
      packagingType,
      barcode,
      sellingPrice: parseFloat(sellingPrice),
      minSellingPrice: minSellingPrice ? parseFloat(minSellingPrice) : 0,
    });

    return res.status(201).json({ success: true, message: 'Variant created successfully', data: variant });
  } catch (error) {
    next(error);
  }
};
