const { Request, Response, NextFunction } = require('express');
const { InventoryBalance, InventoryTransaction, StockTransfer, StockTransferItem, Company, RawMaterial, Product, ItemType, TransactionType } = require('../models');

exports.getInventoryBalances = async (req, res, next) => {
  try {
    const { locationId, itemType, search, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    if (locationId) {
      query.locationId = locationId ;
    } else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    if (itemType) {
      query.itemType = itemType ;
    }

    const [balances, total] = await Promise.all([
      InventoryBalance.find(query)
        .populate('locationId', 'name code')
        .populate('unitId', 'name symbol')
        .skip(skip)
        .limit(limitNum)
        .sort({ updatedAt: -1 })
        .lean(),
      InventoryBalance.countDocuments(query),
    ]);

    const rawMaterialIds = balances.filter((b) => b.itemType === 'RAW_MATERIAL').map((b) => b.itemId);
    const productIds = balances.filter((b) => b.itemType !== 'RAW_MATERIAL').map((b) => b.itemId);

    const [materials, products] = await Promise.all([
      RawMaterial.find({ _id: { $in: rawMaterialIds } }).select('name materialCode').lean(),
      Product.find({ _id: { $in: productIds } }).select('name sku').lean(),
    ]);

    const materialMap = new Map(materials.map((material) => [material._id, material]));
    const productMap = new Map(products.map((product) => [product._id, product]));

    return res.status(200).json({
      success: true,
      data: {
        // The UI reads `location` / `unit`; the schema fields are locationId / unitId.
        balances: balances.map((balance) => ({
          ...balance,
          id: balance.id || balance._id,
          location: balance.locationId || null,
          unit: balance.unitId || null,
          itemName: materialMap.get(balance.itemId)?.name || productMap.get(balance.itemId)?.name || balance.itemId,
        })),
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getInventorySummary = async (req, res, next) => {
  try {
    const query = {};
    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    const [totalItems, rawMaterialsCount, finishedGoodsCount, balances] = await Promise.all([
      InventoryBalance.countDocuments(query),
      InventoryBalance.countDocuments({ ...query, itemType: 'RAW_MATERIAL' }),
      InventoryBalance.countDocuments({ ...query, itemType: 'FINISHED_GOOD' }),
      InventoryBalance.find(query).select('itemType itemId availableQuantity').lean(),
    ]);

    // Real valuation and low-stock count from the material/product masters.
    const rawMaterialIds = balances.filter((b) => b.itemType === 'RAW_MATERIAL').map((b) => b.itemId);
    const productIds = balances.filter((b) => b.itemType !== 'RAW_MATERIAL').map((b) => b.itemId);

    const [materials, products] = await Promise.all([
      RawMaterial.find({ _id: { $in: rawMaterialIds } }).select('estimatedPrice reorderLevel').lean(),
      Product.find({ _id: { $in: productIds } }).select('costPrice standardPrice').lean(),
    ]);

    const materialMap = new Map(materials.map((material) => [material._id, material]));
    const productMap = new Map(products.map((product) => [product._id, product]));

    let totalValuation = 0;
    let lowStockCount = 0;

    for (const balance of balances) {
      const available = Number(balance.availableQuantity || 0);

      if (balance.itemType === 'RAW_MATERIAL') {
        const material = materialMap.get(balance.itemId);
        totalValuation += available * Number(material?.estimatedPrice || 0);
        if (available <= Number(material?.reorderLevel || 0)) lowStockCount += 1;
      } else {
        const product = productMap.get(balance.itemId);
        totalValuation += available * Number(product?.costPrice || product?.standardPrice || 0);
        if (available <= 0) lowStockCount += 1;
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        totalItems,
        rawMaterialsCount,
        finishedGoodsCount,
        lowStockCount,
        totalValuation,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getInventoryLedger = async (req, res, next) => {
  try {
    const { locationId, transactionType, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (locationId) query.locationId = locationId ;
    else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) query.locationId = req.user.locationId;

    if (transactionType) query.transactionType = transactionType ;

    const [transactions, total] = await Promise.all([
      InventoryTransaction.find(query)
        .populate('locationId', 'name code')
        .populate('unitId', 'symbol')
        .populate('createdById', 'fullName')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      InventoryTransaction.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        // The UI reads `location` / `unit` / `createdBy`; the schema uses *Id fields.
        transactions: transactions.map((transaction) => ({
          ...transaction,
          id: transaction.id || transaction._id,
          location: transaction.locationId || null,
          unit: transaction.unitId || null,
          createdBy: transaction.createdById || null,
        })),
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getStockTransfers = async (req, res, next) => {
  try {
    const { sourceLocationId, destLocationId, status } = req.query;
    const query = {};

    if (status) query.status = status;
    if (sourceLocationId) query.sourceLocationId = sourceLocationId;
    if (destLocationId) query.destLocationId = destLocationId;

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.$or = [{ sourceLocationId: req.user.locationId }, { destLocationId: req.user.locationId }];
    }

    const transfers = await StockTransfer.find(query)
      .populate('sourceLocationId', 'name code')
      .populate('destLocationId', 'name code')
      .populate('requestedById', 'fullName')
      .populate('approvedById', 'fullName')
      .populate('dispatchedById', 'fullName')
      .populate('receivedById', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    const transfersWithItems = await Promise.all(
      transfers.map(async (transfer) => {
        const transferId = transfer.id || transfer._id;
        // `transfer.id` is not present on lean documents - use the real id.
        const items = await StockTransferItem.find({ transferId }).populate('unitId', 'symbol').lean();
        return {
          ...transfer,
          id: transferId,
          items: items.map((item) => ({ ...item, id: item.id || item._id })),
        };
      })
    );

    return res.status(200).json({ success: true, data: { transfers: transfersWithItems } });
  } catch (error) {
    next(error);
  }
};

exports.createStockTransfer = async (req, res, next) => {
  try {
    const { sourceLocationId, destLocationId, items, notes } = req.body;

    if (!sourceLocationId || !destLocationId || !items || items.length === 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Source location, destination location, and items are required' } });
    }

    if (sourceLocationId === destLocationId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Source and destination locations must be different' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== sourceLocationId && req.user.locationId !== destLocationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Branch managers can only request transfers involving their assigned location' } });
    }

    const count = await StockTransfer.countDocuments();
    const transferNumber = `TRF-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const transfer = await StockTransfer.create({
      transferNumber,
      sourceLocationId,
      destLocationId,
      notes,
      requestedById: req.user?.userId,
      status: 'PENDING_OWNER_APPROVAL',
      companyId,
    });

    const transferItems = [];
    for (const i of items) {
      const tItem = await StockTransferItem.create({
        transferId: transfer.id,
        itemType: i.itemType || 'RAW_MATERIAL',
        itemId: i.itemId,
        requestedQty: parseFloat(i.requestedQty),
        unitId: i.unitId || null,
      });
      transferItems.push(tItem);
    }

    return res.status(201).json({ success: true, message: 'Stock transfer request created and submitted to Owner for approval', data: { ...transfer.toObject(), items: transferItems } });
  } catch (error) {
    next(error);
  }
};

exports.approveStockTransfer = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner can approve stock transfers' } });
    }

    const { id } = req.params;
    const transfer = await StockTransfer.findOne({ $or: [{ _id: id }, { id }] });

    if (!transfer) return res.status(404).json({ success: false, error: { code: 404, message: 'Stock transfer not found' } });
    if (transfer.status !== 'PENDING_OWNER_APPROVAL' && transfer.status !== 'DRAFT') {
      return res.status(400).json({ success: false, error: { code: 400, message: `Cannot approve transfer in status: ${transfer.status}` } });
    }

    const updated = await StockTransfer.findOneAndUpdate(
      { _id: transfer.id },
      { $set: { status: 'APPROVED', approvedById: req.user.userId } },
      { new: true }
    );

    return res.status(200).json({ success: true, message: 'Stock transfer approved by Owner', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.dispatchStockTransfer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const transfer = await StockTransfer.findOne({ $or: [{ _id: id }, { id }] });

    if (!transfer) return res.status(404).json({ success: false, error: { code: 404, message: 'Stock transfer not found' } });
    if (transfer.status !== 'APPROVED') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Only approved transfers can be dispatched' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== transfer.sourceLocationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only source branch manager or owner can dispatch transfers' } });
    }

    const items = await StockTransferItem.find({ transferId: transfer.id });

    // Validate sufficient stock before dispatching
    for (const item of items) {
      const balance = await InventoryBalance.findOne({
        locationId: transfer.sourceLocationId,
        itemType: item.itemType,
        itemId: item.itemId,
      });

      if (!balance || balance.availableQuantity < item.requestedQty) {
        return res.status(400).json({
          success: false,
          error: {
            code: 400,
            message: `Insufficient available stock in source location for item ${item.itemId}. Available: ${balance?.availableQuantity || 0}, Requested: ${item.requestedQty}`,
          },
        });
      }
    }

    // Atomic state lock to prevent double dispatch
    const updatedTransfer = await StockTransfer.findOneAndUpdate(
      { _id: transfer.id, status: 'APPROVED' },
      {
        $set: {
          status: 'DISPATCHED',
          dispatchedById: req.user?.userId,
          dispatchedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!updatedTransfer) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Transfer dispatch failed or already dispatched' } });
    }

    // Deduct available stock from source location & move to in-transit
    for (const item of items) {
      const qty = item.requestedQty;
      await StockTransferItem.updateOne({ _id: item.id }, { dispatchedQty: qty });

      await InventoryBalance.findOneAndUpdate(
        { locationId: transfer.sourceLocationId, itemType: item.itemType, itemId: item.itemId },
        {
          $inc: { availableQuantity: -qty, inTransitQuantity: qty },
          $set: { lastMovementDate: new Date() },
        }
      );

      await InventoryTransaction.create({
        transactionNumber: `TXN-TRF-OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        locationId: transfer.sourceLocationId,
        itemType: item.itemType,
        itemId: item.itemId,
        quantity: -qty,
        unitId: item.unitId,
        transactionType: 'STOCK_TRANSFER_OUT',
        referenceDocType: 'StockTransfer',
        referenceDocId: transfer.id,
        createdById: req.user?.userId,
        notes: `Dispatched to location ${transfer.destLocationId}`,
        companyId: transfer.companyId,
      });
    }

    return res.status(200).json({ success: true, message: 'Stock transfer dispatched. Source stock moved to in-transit.', data: updatedTransfer });
  } catch (error) {
    next(error);
  }
};

exports.receiveStockTransfer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const transfer = await StockTransfer.findOne({ $or: [{ _id: id }, { id }] });

    if (!transfer) return res.status(404).json({ success: false, error: { code: 404, message: 'Stock transfer not found' } });
    if (transfer.status !== 'DISPATCHED') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Only dispatched transfers can be received' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== transfer.destLocationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only destination branch manager or owner can receive transfers' } });
    }

    // Atomic state lock to prevent double receiving
    const updatedTransfer = await StockTransfer.findOneAndUpdate(
      { _id: transfer.id, status: 'DISPATCHED' },
      {
        $set: {
          status: 'RECEIVED',
          receivedById: req.user?.userId,
          receivedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!updatedTransfer) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Transfer receipt failed or already received' } });
    }

    const items = await StockTransferItem.find({ transferId: transfer.id });

    // Deduct in-transit stock and add to destination location available stock
    for (const item of items) {
      const qty = item.dispatchedQty || item.requestedQty;
      await StockTransferItem.updateOne({ _id: item.id }, { receivedQty: qty });

      // Reduce in-transit stock from source balance record
      await InventoryBalance.findOneAndUpdate(
        { locationId: transfer.sourceLocationId, itemType: item.itemType, itemId: item.itemId },
        {
          $inc: { inTransitQuantity: -qty },
          $set: { lastMovementDate: new Date() },
        }
      );

      // Increment destination balance record (create if doesn't exist)
      await InventoryBalance.findOneAndUpdate(
        { locationId: transfer.destLocationId, itemType: item.itemType, itemId: item.itemId },
        {
          $inc: { availableQuantity: qty, usableQuantity: qty },
          $set: { lastMovementDate: new Date(), unitId: item.unitId, companyId: transfer.companyId },
        },
        { upsert: true, new: true }
      );

      await InventoryTransaction.create({
        transactionNumber: `TXN-TRF-IN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        locationId: transfer.destLocationId,
        itemType: item.itemType,
        itemId: item.itemId,
        quantity: qty,
        unitId: item.unitId,
        transactionType: 'STOCK_TRANSFER_IN',
        referenceDocType: 'StockTransfer',
        referenceDocId: transfer.id,
        createdById: req.user?.userId,
        notes: `Received from source location ${transfer.sourceLocationId}`,
        companyId: transfer.companyId,
      });
    }

    return res.status(200).json({ success: true, message: 'Stock transfer received. Destination inventory updated.', data: updatedTransfer });
  } catch (error) {
    next(error);
  }
};

exports.adjustInventoryBalance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { availableQuantity, reason } = req.body;

    const newQuantity = Number(availableQuantity);
    if (!Number.isFinite(newQuantity) || newQuantity < 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Available quantity must be a non-negative number' } });
    }
    if (!reason || !String(reason).trim()) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'A reason is required for stock adjustments' } });
    }

    const balance = await InventoryBalance.findOne({ $or: [{ _id: id }, { id }] });
    if (!balance) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Inventory balance not found' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && String(req.user.locationId) !== String(balance.locationId)) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Branch managers can only adjust stock in their own location' } });
    }

    const previousQuantity = Number(balance.availableQuantity || 0);
    const delta = newQuantity - previousQuantity;

    if (delta === 0) {
      return res.status(200).json({ success: true, message: 'No quantity change', data: { ...balance.toObject(), id: balance.id, previousQuantity, delta } });
    }

    const updated = await InventoryBalance.findOneAndUpdate(
      { _id: balance.id },
      { $set: { availableQuantity: newQuantity, usableQuantity: newQuantity, lastMovementDate: new Date() } },
      { new: true }
    );

    await InventoryTransaction.create({
      transactionNumber: `TXN-ADJ-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      locationId: balance.locationId,
      itemType: balance.itemType,
      itemId: balance.itemId,
      quantity: delta,
      unitId: balance.unitId,
      transactionType: delta > 0 ? 'STOCK_ADJUSTMENT_IN' : 'STOCK_ADJUSTMENT_OUT',
      referenceDocType: 'InventoryAdjustment',
      referenceDocId: balance.id,
      createdById: req.user?.userId,
      notes: `Stock adjusted from ${previousQuantity} to ${newQuantity}. Reason: ${String(reason).trim()}`,
      companyId: balance.companyId || req.user?.companyId || null,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock adjusted successfully',
      data: { ...updated.toObject(), id: updated.id, previousQuantity, delta },
    });
  } catch (error) {
    next(error);
  }
};
