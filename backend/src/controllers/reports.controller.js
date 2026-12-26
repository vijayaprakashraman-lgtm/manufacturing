const { Request, Response, NextFunction } = require('express');
const { Customer, Product, Employee, Location, ProductionBatchModel, SalesInvoice, SalesPayment, InventoryBalance, QualityInspection, MarketingProspect, RawMaterial } = require('../models');

exports.getOwnerDashboard = async (req, res, next) => {
  try {
    const locationId = req.query.locationId  || (req.user?.role === 'BRANCH_MANAGER' ? req.user.locationId : undefined);

    const queryLoc = locationId ? { locationId } : {};

    const [
      totalCustomers,
      totalProducts,
      totalEmployees,
      totalBranches,
      productionBatchesCount,
      invoices,
      payments,
      lowStockItems,
      inspectionsCount,
      prospectsCount,
    ] = await Promise.all([
      Customer.countDocuments(),
      Product.countDocuments(),
      Employee.countDocuments(),
      Location.countDocuments(),
      ProductionBatchModel.countDocuments(queryLoc),
      SalesInvoice.find(queryLoc).lean(),
      SalesPayment.find().lean(),
      InventoryBalance.countDocuments({ ...queryLoc, availableQuantity: { $lte: 10 } }),
      QualityInspection.countDocuments(queryLoc),
      MarketingProspect.countDocuments(queryLoc),
    ]);

    let totalRevenue = 0;
    let totalOutstanding = 0;
    for (const inv of invoices) {
      totalRevenue += Number(inv.grandTotal || 0);
      totalOutstanding += Number(inv.outstandingAmount || 0);
    }

    let totalCollected = 0;
    for (const pay of payments) {
      totalCollected += Number(pay.amount || 0);
    }

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalRevenue,
          totalCollected,
          totalOutstanding,
          totalCustomers,
          totalProducts,
          totalEmployees,
          totalBranches,
        },
        manufacturing: {
          productionBatchesCount,
        },
        inventory: {
          lowStockItemsCount: lowStockItems,
        },
        quality: {
          totalInspections: inspectionsCount,
        },
        marketing: {
          totalProspects: prospectsCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getManufacturingReport = async (req, res, next) => {
  try {
    const batches = await ProductionBatchModel.find()
      .populate('productId', 'name')
      .populate('locationId', 'name')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: {
        // The UI reads `product` / `location`; the schema fields are *Id.
        productionBatches: batches.map((batch) => ({
          ...batch,
          id: batch.id || batch._id,
          product: batch.productId || null,
          location: batch.locationId || null,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getInventoryReport = async (req, res, next) => {
  try {
    const balances = await InventoryBalance.find()
      .populate('locationId', 'name')
      .sort({ updatedAt: -1 })
      .lean();

    const rawMaterialIds = balances.filter((b) => b.itemType === 'RAW_MATERIAL').map((b) => b.itemId);
    const productIds = balances.filter((b) => b.itemType !== 'RAW_MATERIAL').map((b) => b.itemId);

    const [materials, products] = await Promise.all([
      RawMaterial.find({ _id: { $in: rawMaterialIds } }).select('name').lean(),
      Product.find({ _id: { $in: productIds } }).select('name').lean(),
    ]);
    const nameById = new Map([...materials, ...products].map((doc) => [doc._id, doc.name]));

    return res.status(200).json({
      success: true,
      data: {
        inventoryBalances: balances.map((balance) => ({
          ...balance,
          id: balance.id || balance._id,
          location: balance.locationId || null,
          itemName: nameById.get(balance.itemId) || balance.itemId,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getSalesReport = async (req, res, next) => {
  try {
    const invoices = await SalesInvoice.find()
      .populate('customerId', 'customerName')
      .populate('locationId', 'name')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: {
        invoices: invoices.map((invoice) => ({
          ...invoice,
          id: invoice.id || invoice._id,
          customer: invoice.customerId || null,
          location: invoice.locationId || null,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};
