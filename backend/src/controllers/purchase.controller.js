const { Request, Response, NextFunction } = require('express');
const { Purchase, PurchaseItem, GoodsReceipt, GoodsReceiptItem, Company, RawMaterial, InventoryBalance, InventoryTransaction, PurchaseStatus } = require('../models');

exports.getPurchases = async (req, res, next) => {
  try {
    const { status, supplierId, locationId, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (status) query.status = status ;
    if (supplierId) query.supplierId = supplierId ;

    if (locationId) {
      query.locationId = locationId ;
    } else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    const [purchases, total] = await Promise.all([
      Purchase.find(query)
        .populate('supplierId', 'name code')
        .populate('locationId', 'name code')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      Purchase.countDocuments(query),
    ]);

    const purchasesWithDetails = await Promise.all(
      purchases.map(async (p) => {
        const purchaseId = p.id || p._id;
        const items = await PurchaseItem.find({ purchaseId }).populate('rawMaterialId').populate('unitId').lean();
        const goodsReceipts = await GoodsReceipt.find({ purchaseId }).lean();
        return {
          ...p,
          id: purchaseId,
          // The UI reads `supplier` / `location`; the schema fields are *Id.
          supplier: p.supplierId || null,
          location: p.locationId || null,
          items: items.map((item) => ({ ...item, id: item.id || item._id })),
          goodsReceipts: goodsReceipts.map((receipt) => ({ ...receipt, id: receipt.id || receipt._id })),
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: {
        purchases: purchasesWithDetails,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getPurchaseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const purchase = await Purchase.findOne({ $or: [{ _id: id }, { id }] }).populate('supplierId').populate('locationId').lean();

    if (!purchase) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Purchase order not found' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER') {
      const purchaseLocationId = purchase.locationId?.id || purchase.locationId?._id || purchase.locationId;
      if (String(req.user.locationId) !== String(purchaseLocationId)) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden' } });
      }
    }

    const purchaseId = purchase.id || purchase._id;
    const items = await PurchaseItem.find({ purchaseId }).populate('rawMaterialId').populate('unitId').lean();
    const goodsReceipts = await GoodsReceipt.find({ purchaseId }).lean();

    return res.status(200).json({
      success: true,
      data: {
        ...purchase,
        id: purchaseId,
        supplier: purchase.supplierId || null,
        location: purchase.locationId || null,
        items: items.map((item) => ({ ...item, id: item.id || item._id })),
        goodsReceipts: goodsReceipts.map((receipt) => ({ ...receipt, id: receipt.id || receipt._id })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createPurchase = async (req, res, next) => {
  try {
    const { supplierId, locationId, expectedDeliveryDate, supplierReference, items, notes } = req.body;

    if (!supplierId || !locationId || !items || items.length === 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Supplier, location, and items are required' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Branch manager can only create purchases for their own branch' } });
    }

    const count = await Purchase.countDocuments();
    const purchaseNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    let subTotal = 0;
    const processedItems = [];

    const purchase = await Purchase.create({
      purchaseNumber,
      supplierId,
      locationId,
      expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : null,
      supplierReference,
      subTotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      notes,
      createdById: req.user?.userId,
      status: 'ORDERED',
      companyId: company?.id,
    });

    for (const item of items) {
      const qty = parseFloat(item.orderedQuantity);
      const price = parseFloat(item.unitPrice);
      const discount = parseFloat(item.discount || 0);
      const taxRate = parseFloat(item.taxRate || 0);
      const lineNet = qty * price - discount;
      const lineTax = lineNet * (taxRate / 100);
      const lineTotal = lineNet + lineTax;
      subTotal += lineTotal;

      const pItem = await PurchaseItem.create({
        purchaseId: purchase.id,
        rawMaterialId: item.rawMaterialId,
        orderedQuantity: qty,
        unitId: item.unitId || null,
        unitPrice: price,
        discount,
        taxRate,
        lineTotal,
      });
      processedItems.push(pItem);
    }

    await Purchase.updateOne({ _id: purchase.id }, { subTotal, grandTotal: subTotal });

    return res.status(201).json({ success: true, message: 'Purchase order created successfully', data: { ...purchase.toObject(), items: processedItems } });
  } catch (error) {
    next(error);
  }
};

exports.createGoodsReceipt = async (req, res, next) => {
  try {
    const { purchaseId, locationId, items, notes } = req.body;

    if (!purchaseId || !locationId || !items || items.length === 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Purchase ID, location ID, and items are required' } });
    }

    const purchase = await Purchase.findOne({ $or: [{ _id: purchaseId }, { id: purchaseId }] });
    if (!purchase) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Purchase order not found' } });
    }

    // The UI can send populated objects - normalize everything to plain ids first.
    const locationKey = typeof locationId === 'object' && locationId !== null ? locationId.id || locationId._id : locationId;

    const normalizedItems = items.map((item) => {
      const rawMaterial = item.rawMaterialId;
      return {
        ...item,
        received: parseFloat(item.receivedQuantity) || 0,
        accepted: parseFloat(item.acceptedQuantity) || 0,
        rejected: parseFloat(item.rejectedQuantity) || 0,
        rawMaterialKey:
          typeof rawMaterial === 'object' && rawMaterial !== null ? rawMaterial.id || rawMaterial._id : rawMaterial,
      };
    });

    const invalidItem = normalizedItems.find((item) => item.accepted + item.rejected > item.received + 0.0001);
    if (invalidItem) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Accepted + rejected quantity cannot exceed received quantity' } });
    }

    const count = await GoodsReceipt.countDocuments();
    const receiptNumber = `GRN-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const goodsReceipt = await GoodsReceipt.create({
      receiptNumber,
      purchaseId: purchase.id,
      locationId: locationKey,
      receivedById: req.user?.userId,
      notes,
      companyId,
    });

    const receiptItems = [];
    for (const item of normalizedItems) {
      const grItem = await GoodsReceiptItem.create({
        goodsReceiptId: goodsReceipt.id,
        purchaseItemId: item.purchaseItemId || null,
        rawMaterialId: item.rawMaterialKey,
        orderedQuantity: parseFloat(item.orderedQuantity) || 0,
        receivedQuantity: item.received,
        acceptedQuantity: item.accepted,
        rejectedQuantity: item.rejected,
        rejectionReason: item.rejectionReason || null,
        batchNumber: item.batchNumber || null,
        expiryDate: item.expiryDate ? new Date(item.expiryDate) : null,
      });
      receiptItems.push(grItem);

      // Accepted stock actually enters the location's inventory.
      if (item.accepted > 0 && item.rawMaterialKey) {
        const rawMaterial = await RawMaterial.findOne({ $or: [{ _id: item.rawMaterialKey }, { id: item.rawMaterialKey }] }).lean();
        const unitId = rawMaterial?.baseUnitId || null;

        await InventoryBalance.findOneAndUpdate(
          { locationId: locationKey, itemType: 'RAW_MATERIAL', itemId: item.rawMaterialKey, batchId: null },
          {
            $inc: { availableQuantity: item.accepted, usableQuantity: item.accepted },
            $set: { lastMovementDate: new Date(), unitId, companyId },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        await InventoryTransaction.create({
          transactionNumber: `TXN-GRN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          locationId: locationKey,
          itemType: 'RAW_MATERIAL',
          itemId: item.rawMaterialKey,
          quantity: item.accepted,
          unitId,
          transactionType: 'PURCHASE_RECEIPT',
          referenceDocType: 'GoodsReceipt',
          referenceDocId: goodsReceipt.id,
          createdById: req.user?.userId,
          notes: `Goods receipt ${receiptNumber}`,
          companyId,
        });
      }
    }

    const isFullyReceived = normalizedItems.every(
      (item) => item.accepted >= (parseFloat(item.orderedQuantity) || 0)
    );
    await Purchase.updateOne({ _id: purchase.id }, { status: isFullyReceived ? 'RECEIVED' : 'PARTIALLY_RECEIVED' });

    return res.status(201).json({
      success: true,
      message: 'Goods receipt recorded and stock added to inventory',
      data: { ...goodsReceipt.toObject(), items: receiptItems },
    });
  } catch (error) {
    next(error);
  }
};
