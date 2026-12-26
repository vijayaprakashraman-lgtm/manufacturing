const mongoose = require('mongoose');
const { Schema, Document, Model } = require('mongoose');
const { randomUUID } = require('crypto');
const { ReportStatus } = require('./Production');

const CustomerType = {
  INDIVIDUAL: 'INDIVIDUAL',
  RETAIL_SHOP: 'RETAIL_SHOP',
  WHOLESALE_CUSTOMER: 'WHOLESALE_CUSTOMER',
  DISTRIBUTOR: 'DISTRIBUTOR',
  DEALER: 'DEALER',
  BUSINESS_ORGANIZATION: 'BUSINESS_ORGANIZATION',
  OTHER: 'OTHER'
};
exports.CustomerType = CustomerType;

const QuotationStatus = {
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED'
};
exports.QuotationStatus = QuotationStatus;

const SalesOrderStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  CONFIRMED: 'CONFIRMED',
  PARTIALLY_FULFILLED: 'PARTIALLY_FULFILLED',
  FULFILLED: 'FULFILLED',
  CANCELLED: 'CANCELLED'
};
exports.SalesOrderStatus = SalesOrderStatus;

const InvoiceStatus = {
  DRAFT: 'DRAFT',
  ISSUED: 'ISSUED',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  VOID: 'VOID'
};
exports.InvoiceStatus = InvoiceStatus;

const PaymentStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REVERSED: 'REVERSED',
  REFUNDED: 'REFUNDED'
};
exports.PaymentStatus = PaymentStatus;



const CustomerSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    customerCode: { type: String, required: true, unique: true },
    customerType: { type: String, enum: Object.values(CustomerType), default: 'RETAIL_SHOP' },
    otherTypeLabel: { type: String, default: null },
    customerName: { type: String, required: true },
    contactPerson: { type: String, default: null },
    mobileNumber: { type: String, default: null },
    email: { type: String, default: null },
    billingAddress: { type: String, default: null },
    shippingAddress: { type: String, default: null },
    city: { type: String, default: null },
    state: { type: String, default: null },
    postalCode: { type: String, default: null },
    country: { type: String, default: null },
    taxNumber: { type: String, default: null },
    creditLimit: { type: Number, default: 0.0 },
    paymentTerms: { type: String, default: 'NET_30' },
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

CustomerSchema.index({ customerName: 1 });



const SalesQuotationSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    quotationNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    customerId: { type: String, ref: 'Customer', required: true },
    quotationDate: { type: Date, default: Date.now },
    validityDate: { type: Date, default: null },
    subTotal: { type: Number, default: 0.0 },
    taxTotal: { type: Number, default: 0.0 },
    grandTotal: { type: Number, default: 0.0 },
    status: { type: String, enum: Object.values(QuotationStatus), default: 'DRAFT' },
    createdById: { type: String, ref: 'User', default: null },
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



const SalesQuotationItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    quotationId: { type: String, ref: 'SalesQuotation', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    subTotal: { type: Number, required: true },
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



const SalesOrderSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    orderNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    customerId: { type: String, ref: 'Customer', required: true },
    orderDate: { type: Date, default: Date.now },
    expectedDeliveryDate: { type: Date, default: null },
    subTotal: { type: Number, default: 0.0 },
    taxTotal: { type: Number, default: 0.0 },
    grandTotal: { type: Number, default: 0.0 },
    status: { type: String, enum: Object.values(SalesOrderStatus), default: 'CONFIRMED' },
    createdById: { type: String, ref: 'User', default: null },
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



const SalesOrderItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    orderId: { type: String, ref: 'SalesOrder', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    orderedQuantity: { type: Number, required: true },
    fulfilledQuantity: { type: Number, default: 0.0 },
    unitPrice: { type: Number, required: true },
    subTotal: { type: Number, required: true },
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



const SalesInvoiceSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    invoiceNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    customerId: { type: String, ref: 'Customer', required: true },
    orderId: { type: String, ref: 'SalesOrder', default: null },
    invoiceDate: { type: Date, default: Date.now },
    dueDate: { type: Date, default: null },
    subTotal: { type: Number, default: 0.0 },
    taxTotal: { type: Number, default: 0.0 },
    grandTotal: { type: Number, default: 0.0 },
    paidAmount: { type: Number, default: 0.0 },
    outstandingAmount: { type: Number, default: 0.0 },
    status: { type: String, enum: Object.values(InvoiceStatus), default: 'ISSUED' },
    createdById: { type: String, ref: 'User', default: null },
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



const SalesInvoiceItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    invoiceId: { type: String, ref: 'SalesInvoice', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    subTotal: { type: Number, required: true },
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



const SalesPaymentSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    paymentNumber: { type: String, required: true, unique: true },
    customerId: { type: String, ref: 'Customer', required: true },
    invoiceId: { type: String, ref: 'SalesInvoice', default: null },
    paymentDate: { type: Date, default: Date.now },
    paymentMethod: { type: String, default: 'CASH' },
    amount: { type: Number, required: true },
    referenceNumber: { type: String, default: null },
    status: { type: String, enum: Object.values(PaymentStatus), default: 'COMPLETED' },
    createdById: { type: String, ref: 'User', default: null },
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



const SalesReturnSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    returnNumber: { type: String, required: true, unique: true },
    invoiceId: { type: String, ref: 'SalesInvoice', required: true },
    customerId: { type: String, ref: 'Customer', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    returnDate: { type: Date, default: Date.now },
    reason: { type: String, required: true },
    status: { type: String, enum: Object.values(ReportStatus), default: 'SUBMITTED' },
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



const SaleSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    invoiceNo: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    userId: { type: String, ref: 'User', required: true },
    customerName: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    status: { type: String, default: 'COMPLETED' },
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



const SaleItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    saleId: { type: String, ref: 'Sale', required: true },
    productId: { type: String, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    subTotal: { type: Number, required: true },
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

const Customer = mongoose.models.Customer || mongoose.model('Customer', CustomerSchema, 'customers');
exports.Customer = Customer;
const SalesQuotation = mongoose.models.SalesQuotation || mongoose.model('SalesQuotation', SalesQuotationSchema, 'sales_quotations');
exports.SalesQuotation = SalesQuotation;
const SalesQuotationItem = mongoose.models.SalesQuotationItem || mongoose.model('SalesQuotationItem', SalesQuotationItemSchema, 'sales_quotation_items');
exports.SalesQuotationItem = SalesQuotationItem;
const SalesOrder = mongoose.models.SalesOrder || mongoose.model('SalesOrder', SalesOrderSchema, 'sales_orders');
exports.SalesOrder = SalesOrder;
const SalesOrderItem = mongoose.models.SalesOrderItem || mongoose.model('SalesOrderItem', SalesOrderItemSchema, 'sales_order_items');
exports.SalesOrderItem = SalesOrderItem;
const SalesInvoice = mongoose.models.SalesInvoice || mongoose.model('SalesInvoice', SalesInvoiceSchema, 'sales_invoices');
exports.SalesInvoice = SalesInvoice;
const SalesInvoiceItem = mongoose.models.SalesInvoiceItem || mongoose.model('SalesInvoiceItem', SalesInvoiceItemSchema, 'sales_invoice_items');
exports.SalesInvoiceItem = SalesInvoiceItem;
const SalesPayment = mongoose.models.SalesPayment || mongoose.model('SalesPayment', SalesPaymentSchema, 'sales_payments');
exports.SalesPayment = SalesPayment;
const SalesReturn = mongoose.models.SalesReturn || mongoose.model('SalesReturn', SalesReturnSchema, 'sales_returns');
exports.SalesReturn = SalesReturn;
const Sale = mongoose.models.Sale || mongoose.model('Sale', SaleSchema, 'sales');
exports.Sale = Sale;
const SaleItem = mongoose.models.SaleItem || mongoose.model('SaleItem', SaleItemSchema, 'sale_items');
exports.SaleItem = SaleItem;
