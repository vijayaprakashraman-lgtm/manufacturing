const { Request, Response, NextFunction } = require('express');
const { PackagingConfiguration, PackingOrder, DispatchPreparation, DispatchPreparationItem, Company, PackingOrderStatus, DispatchStatus } = require('../models');

exports.getPackagingConfigs = async (req, res, next) => {
  try {
    const configs = await PackagingConfiguration.find()
      .populate('productId', 'name sku')
      .populate('variantId', 'variantName')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { configurations: configs } });
  } catch (error) {
    next(error);
  }
};

exports.createPackagingConfig = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can create packaging configurations' } });
    }

    const { productId, variantId, description, quantityPerPackage, packagesPerCarton } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Product is required' } });
    }

    const count = await PackagingConfiguration.countDocuments();
    const configCode = `PCFG-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const config = await PackagingConfiguration.create({
      configCode,
      productId,
      variantId: variantId || null,
      description,
      quantityPerPackage: quantityPerPackage ? parseFloat(quantityPerPackage) : 1.0,
      packagesPerCarton: packagesPerCarton ? parseFloat(packagesPerCarton) : 1.0,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Packaging configuration created successfully', data: config });
  } catch (error) {
    next(error);
  }
};

exports.getPackingOrders = async (req, res, next) => {
  try {
    const orders = await PackingOrder.find()
      .populate('locationId', 'name')
      .populate('productId', 'name')
      .populate('configurationId', 'configCode description')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { packingOrders: orders } });
  } catch (error) {
    next(error);
  }
};

exports.createPackingOrder = async (req, res, next) => {
  try {
    const { locationId, productId, variantId, configurationId, plannedQuantity, packageCount, notes } = req.body;

    if (!locationId || !productId || !configurationId || !plannedQuantity) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location, product, configuration, and planned quantity are required' } });
    }

    const count = await PackingOrder.countDocuments();
    const orderNumber = `PAK-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const order = await PackingOrder.create({
      orderNumber,
      locationId,
      productId,
      variantId: variantId || null,
      configurationId,
      plannedQuantity: parseFloat(plannedQuantity),
      packageCount: packageCount ? parseFloat(packageCount) : parseFloat(plannedQuantity),
      createdById: req.user?.userId,
      status: 'APPROVED',
      notes,
      companyId: company?.id,
    });

    return res.status(201).json({ success: true, message: 'Packing order created successfully', data: order });
  } catch (error) {
    next(error);
  }
};

exports.getDispatchPreparations = async (req, res, next) => {
  try {
    const dispatches = await DispatchPreparation.find()
      .populate('locationId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const dispatchesWithItems = await Promise.all(
      dispatches.map(async (d) => {
        const items = await DispatchPreparationItem.find({ dispatchId: d.id }).populate('productId', 'name').lean();
        return { ...d, items };
      })
    );

    return res.status(200).json({ success: true, data: { dispatches: dispatchesWithItems } });
  } catch (error) {
    next(error);
  }
};

exports.createDispatchPreparation = async (req, res, next) => {
  try {
    const { locationId, destinationDetails, items, notes } = req.body;

    if (!locationId || !items || items.length === 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location and items are required' } });
    }

    const count = await DispatchPreparation.countDocuments();
    const dispatchNumber = `DSP-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const dispatch = await DispatchPreparation.create({
      dispatchNumber,
      locationId,
      destinationDetails,
      notes,
      createdById: req.user?.userId,
      status: 'READY_FOR_DISPATCH',
      companyId: company?.id,
    });

    const dispatchItems = [];
    for (const i of items) {
      const dItem = await DispatchPreparationItem.create({
        dispatchId: dispatch.id,
        productId: i.productId,
        variantId: i.variantId || null,
        quantity: parseFloat(i.quantity),
      });
      dispatchItems.push(dItem);
    }

    return res.status(201).json({ success: true, message: 'Dispatch preparation record created successfully', data: { ...dispatch.toObject(), items: dispatchItems } });
  } catch (error) {
    next(error);
  }
};
