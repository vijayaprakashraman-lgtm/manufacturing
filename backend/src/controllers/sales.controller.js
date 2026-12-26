const { Request, Response, NextFunction } = require('express');
const { Customer, SalesInvoice, SalesInvoiceItem, SalesPayment, InventoryTransaction, InventoryBalance, Company, CustomerType, InvoiceStatus, PaymentStatus, Employee, Location } = require('../models');

exports.getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 }).lean();
    const invoices = await SalesInvoice.find({ status: { $ne: 'CANCELLED' } }).lean();

    const customerBalanceMap = {};
    for (const inv of invoices) {
      if (!inv.customerId) continue;
      const custId = typeof inv.customerId === 'object'
        ? (inv.customerId._id || inv.customerId.id || '').toString()
        : inv.customerId.toString();

      if (custId) {
        customerBalanceMap[custId] = (customerBalanceMap[custId] || 0) + Number(inv.outstandingAmount || 0);
      }
    }

    const customerList = customers.map((customer) => {
      const id = (customer.id || customer._id || '').toString();
      return {
        ...customer,
        id,
        outstandingBalance: customerBalanceMap[id] || 0,
      };
    });

    return res.status(200).json({
      success: true,
      data: { customers: customerList },
    });
  } catch (error) {
    next(error);
  }
};

exports.createCustomer = async (req, res, next) => {
  try {
    const { customerType, otherTypeLabel, customerName, contactPerson, mobileNumber, email, billingAddress, city, state, creditLimit, paymentTerms, taxNumber } = req.body;
    if (!customerName || !mobileNumber) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Customer name and mobile number are required' } });
    }

    const { validateMobileNumber, validateEmailAddress, validateGSTIN } = require('../middleware/validation.middleware');

    const phoneVal = validateMobileNumber(mobileNumber);
    if (!phoneVal.isValid) {
      return res.status(400).json({ success: false, error: { code: 400, message: phoneVal.message } });
    }

    if (email) {
      const emailVal = validateEmailAddress(email);
      if (!emailVal.isValid) {
        return res.status(400).json({ success: false, error: { code: 400, message: emailVal.message } });
      }
    }

    if (taxNumber) {
      const gstinVal = validateGSTIN(taxNumber);
      if (!gstinVal.isValid) {
        return res.status(400).json({ success: false, error: { code: 400, message: gstinVal.message } });
      }
    }

    const count = await Customer.countDocuments();
    const customerCode = `CUST-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const customer = await Customer.create({
      customerCode,
      customerType: customerType ? (customerType ) : 'RETAIL_SHOP',
      otherTypeLabel: customerType === 'OTHER' ? (otherTypeLabel || 'Other') : null,
      customerName,
      contactPerson,
      mobileNumber,
      email,
      billingAddress,
      city,
      state,
      taxNumber: taxNumber || null,
      creditLimit: customerType === 'INDIVIDUAL' ? 0 : (creditLimit ? parseFloat(creditLimit) : 50000.0),
      paymentTerms: paymentTerms || 'NET_30',
      companyId,
    });

    return res.status(201).json({ success: true, message: 'Customer created successfully', data: customer });
  } catch (error) {
    next(error);
  }
};

exports.getInvoices = async (req, res, next) => {
  try {
    const { locationId, status } = req.query;
    const query = {};
    if (status) query.status = status;

    if (req.user?.role === 'MARKETING_EMPLOYEE' && req.user.userId) {
      query.createdById = req.user.userId;
    } else if (locationId) {
      query.locationId = locationId;
    } else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    const invoices = await SalesInvoice.find(query)
      .populate('customerId', 'customerName customerCode email mobileNumber')
      .populate('locationId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const invoicesWithItems = await Promise.all(
      invoices.map(async (inv) => {
        const invoiceId = inv.id || inv._id;
        const items = await SalesInvoiceItem.find({ invoiceId }).populate('productId', 'name').lean();
        return {
          ...inv,
          id: invoiceId,
          // The UI reads `customer` / `location`; the schema fields are customerId / locationId.
          customer: inv.customerId || null,
          location: inv.locationId || null,
          items: items.map((item) => ({ ...item, id: item.id || item._id })),
        };
      })
    );

    return res.status(200).json({ success: true, data: { invoices: invoicesWithItems } });
  } catch (error) {
    next(error);
  }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const { locationId, customerId, items, dueDate, gstRate } = req.body;

    let targetLocationId = locationId || req.user?.locationId;
    if (!targetLocationId) {
      const defaultLoc = await Location.findOne();
      targetLocationId = defaultLoc?._id || defaultLoc?.id;
    }

    if (!targetLocationId || !customerId || !items || items.length === 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location, customer, and items are required' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId && req.user.locationId !== targetLocationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Branch managers can only create invoices for their assigned branch' } });
    }

    let subTotal = 0;
    for (const i of items) {
      subTotal += parseFloat(i.quantity) * parseFloat(i.unitPrice);
    }

    const rate = gstRate !== undefined && gstRate !== null ? parseFloat(gstRate) : 18;
    const taxTotal = subTotal * (rate / 100);
    const grandTotal = subTotal + taxTotal;

    const count = await SalesInvoice.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const invoice = await SalesInvoice.create({
      invoiceNumber,
      locationId: targetLocationId,
      customerId,
      invoiceDate: new Date(),
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      subTotal,
      taxTotal,
      grandTotal,
      outstandingAmount: grandTotal,
      status: 'ISSUED',
      createdById: req.user?.userId,
      companyId,
    });

    const invoiceItems = [];
    for (const i of items) {
      const qty = parseFloat(i.quantity);
      const unitPrice = parseFloat(i.unitPrice);
      const lineSub = qty * unitPrice;

      const item = await SalesInvoiceItem.create({
        invoiceId: invoice._id || invoice.id,
        productId: i.productId,
        variantId: i.variantId || null,
        quantity: qty,
        unitPrice,
        subTotal: lineSub,
      });
      invoiceItems.push(item);

      await InventoryTransaction.create({
        transactionNumber: `TXN-SALE-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        locationId: targetLocationId,
        itemType: 'FINISHED_GOOD',
        itemId: i.productId,
        quantity: -qty,
        transactionType: 'SALES_ISSUE',
        referenceDocType: 'SalesInvoice',
        referenceDocId: invoice._id || invoice.id,
        createdById: req.user?.userId,
        companyId,
      });

      await InventoryBalance.findOneAndUpdate(
        { locationId: targetLocationId, itemType: 'FINISHED_GOOD', itemId: i.productId },
        {
          $inc: { availableQuantity: -qty },
          $set: { lastMovementDate: new Date() },
        },
        { upsert: true }
      );
    }

    if (req.user?.userId) {
      await Employee.findOneAndUpdate(
        { userId: req.user.userId },
        { $inc: { achievedTarget: grandTotal } }
      );
    }

    return res.status(201).json({ success: true, message: 'Invoice issued and inventory deducted successfully', data: { ...invoice.toObject(), items: invoiceItems } });
  } catch (error) {
    next(error);
  }
};

exports.getPayments = async (req, res, next) => {
  try {
    const payments = await SalesPayment.find()
      .populate('customerId', 'customerName customerCode')
      .populate('invoiceId', 'invoiceNumber grandTotal outstandingAmount status')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: {
        payments: payments.map((payment) => ({
          ...payment,
          id: payment.id || payment._id,
          customer: payment.customerId || null,
          invoice: payment.invoiceId || null,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomerStatement = async (req, res, next) => {
  try {
    const { phone, customerId } = req.query;
    if (!phone && !customerId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Phone number or customer id is required' } });
    }

    // The phone number is the customer key: match its last 10 digits so
    // "+91 98765 43210" and "9876543210" resolve to the same customer.
    const digits = phone ? String(phone).replace(/\D/g, '').slice(-10) : '';
    const customerQuery = digits
      ? { mobileNumber: { $regex: digits } }
      : { $or: [{ _id: customerId }, { id: customerId }] };

    const customers = await Customer.find(customerQuery).lean();
    if (customers.length === 0) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Customer not found for this phone number' } });
    }

    const customerIds = customers.map((customer) => customer.id || customer._id);

    const [invoices, payments] = await Promise.all([
      SalesInvoice.find({ customerId: { $in: customerIds } }).sort({ createdAt: 1 }).lean(),
      SalesPayment.find({ customerId: { $in: customerIds } }).sort({ createdAt: 1 }).lean(),
    ]);

    const invoiceNumberById = new Map(invoices.map((inv) => [inv.id || inv._id, inv.invoiceNumber]));

    const overallPaid = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const pendingPayment = invoices.reduce((sum, inv) => sum + Number(inv.outstandingAmount || 0), 0);
    const advancedPaid = payments
      .filter((payment) => !payment.invoiceId)
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        customers: customers.map((customer) => ({ ...customer, id: customer.id || customer._id })),
        summary: {
          overallPaid,
          pendingPayment,
          advancedPaid,
          totalBilled: invoices.reduce((sum, inv) => sum + Number(inv.grandTotal || 0), 0),
        },
        invoices: invoices.map((inv) => ({
          ...inv,
          id: inv.id || inv._id,
          paidAmount: Math.max(0, Number(inv.grandTotal || 0) - Number(inv.outstandingAmount || 0)),
        })),
        payments: payments.map((payment) => ({
          ...payment,
          id: payment.id || payment._id,
          invoiceNumber: payment.invoiceId ? invoiceNumberById.get(payment.invoiceId) || null : null,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createPayment = async (req, res, next) => {
  try {
    const { customerId, invoiceId, amount, paymentMethod, referenceNumber } = req.body;
    if (!customerId || !amount) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Customer and amount are required' } });
    }

    const payAmount = parseFloat(amount);
    if (!Number.isFinite(payAmount) || payAmount <= 0) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Amount must be greater than zero' } });
    }

    let invoice = null;
    if (invoiceId) {
      invoice = await SalesInvoice.findOne({ $or: [{ _id: invoiceId }, { id: invoiceId }] });
      if (!invoice) {
        return res.status(404).json({ success: false, error: { code: 404, message: 'Invoice not found' } });
      }
      if (String(invoice.customerId) !== String(customerId)) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'The selected invoice does not belong to this customer' } });
      }
      if (payAmount > Number(invoice.outstandingAmount)) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: `Amount exceeds the invoice outstanding (₹${invoice.outstandingAmount})` },
        });
      }
    }

    const count = await SalesPayment.countDocuments();
    const paymentNumber = `PAY-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const payment = await SalesPayment.create({
      paymentNumber,
      customerId,
      invoiceId: invoice?.id || null,
      amount: payAmount,
      paymentMethod: paymentMethod || 'CASH',
      referenceNumber,
      status: 'COMPLETED',
      createdById: req.user?.userId,
      companyId,
    });

    // Auto-update invoice outstanding amount and status
    if (invoice) {
      const newOutstanding = Math.max(0, Number(invoice.outstandingAmount) - payAmount);
      const newStatus = newOutstanding <= 0 ? 'PAID' : 'PARTIALLY_PAID';

      await SalesInvoice.updateOne(
        { _id: invoice.id },
        { $set: { outstandingAmount: newOutstanding, status: newStatus } }
      );
    }

    return res.status(201).json({ success: true, message: 'Payment recorded and invoice balance updated successfully', data: payment });
  } catch (error) {
    next(error);
  }
};

exports.getSalesReturns = async (req, res, next) => {
  try {
    const returns = await SalesReturn.find()
      .populate('customerId', 'customerName')
      .populate('locationId', 'name')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { returns } });
  } catch (error) {
    next(error);
  }
};

exports.createSalesReturn = async (req, res, next) => {
  try {
    const { customerId, locationId, invoiceId, items, returnReason } = req.body;
    if (!customerId || !locationId || !items || !Array.isArray(items)) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Customer, location, and items are required' } });
    }

    const count = await SalesReturn.countDocuments();
    const returnNumber = `SR-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    const company = await Company.findOne();

    const salesReturn = await SalesReturn.create({
      returnNumber,
      customerId,
      locationId,
      invoiceId: invoiceId || null,
      returnReason: returnReason || 'DEFECTIVE_OR_EXCESS',
      status: 'APPROVED',
      createdById: req.user?.userId,
      companyId: company?.id,
    });

    // Restock returned finished goods into InventoryBalance
    for (const item of items) {
      if (item.productId && item.quantity) {
        await InventoryBalance.findOneAndUpdate(
          { locationId, itemType: 'FINISHED_GOOD', itemId: item.productId },
          {
            $inc: { availableQuantity: parseFloat(item.quantity), usableQuantity: parseFloat(item.quantity) },
            $set: { lastMovementDate: new Date() },
            $setOnInsert: { companyId: company?.id },
          },
          { upsert: true, new: true }
        );
      }
    }

    return res.status(201).json({ success: true, message: 'Sales return logged and stock restocked to inventory successfully', data: salesReturn });
  } catch (error) {
    next(error);
  }
};
