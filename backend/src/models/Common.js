const mongoose = require('mongoose');
const { Schema,  Model } = require('mongoose');
const { randomUUID } = require('crypto');

const NotificationPriority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};
exports.NotificationPriority = NotificationPriority;

const NotificationStatus = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SENT: 'SENT',
  DELIVERED: 'DELIVERED',
  READ: 'READ',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED'
};
exports.NotificationStatus = NotificationStatus;

const ConsentStatus = {
  UNKNOWN: 'UNKNOWN',
  OPTED_IN: 'OPTED_IN',
  OPTED_OUT: 'OPTED_OUT'
};
exports.ConsentStatus = ConsentStatus;

const DocumentStatus = {
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  DELETED: 'DELETED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};
exports.DocumentStatus = DocumentStatus;

const AccessClassification = {
  COMPANY_WIDE: 'COMPANY_WIDE',
  LOCATION_RESTRICTED: 'LOCATION_RESTRICTED',
  ROLE_RESTRICTED: 'ROLE_RESTRICTED',
  USER_RESTRICTED: 'USER_RESTRICTED',
  CONFIDENTIAL: 'CONFIDENTIAL'
};
exports.AccessClassification = AccessClassification;



const SavedReportSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    reportName: { type: String, required: true },
    category: { type: String, required: true },
    filters: { type: String, default: null },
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



const ReportScheduleSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    reportName: { type: String, required: true },
    frequency: { type: String, default: 'WEEKLY' },
    recipients: { type: String, default: null },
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



const NotificationSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    userId: { type: String, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: { type: String, default: 'GENERAL' },
    priority: { type: String, enum: Object.values(NotificationPriority), default: 'NORMAL' },
    status: { type: String, enum: Object.values(NotificationStatus), default: 'PENDING' },
    readStatus: { type: Boolean, default: false },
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



const WhatsAppContactSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    entityName: { type: String, required: true },
    mobileNumber: { type: String, required: true, unique: true },
    countryCode: { type: String, default: '+91' },
    consentStatus: { type: String, enum: Object.values(ConsentStatus), default: 'UNKNOWN' },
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



const WhatsAppMessageTemplateSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    templateName: { type: String, required: true, unique: true },
    category: { type: String, default: 'TRANSACTIONAL' },
    language: { type: String, default: 'en' },
    bodyText: { type: String, required: true },
    status: { type: String, default: 'APPROVED' },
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



const WhatsAppOutboundMessageSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    recipientNumber: { type: String, required: true },
    templateName: { type: String, required: true },
    messageBody: { type: String, required: true },
    status: { type: String, enum: Object.values(NotificationStatus), default: 'PENDING' },
    providerRef: { type: String, default: null },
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



const DocumentSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    locationId: { type: String, ref: 'Location', default: null },
    documentNumber: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, default: 'GENERAL' },
    fileKey: { type: String, required: true },
    mimeType: { type: String, default: 'application/pdf' },
    fileSize: { type: Number, default: 0 },
    classification: { type: String, enum: Object.values(AccessClassification), default: 'COMPANY_WIDE' },
    status: { type: String, enum: Object.values(DocumentStatus), default: 'ACTIVE' },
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



const DocumentVersionSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    documentId: { type: String, ref: 'Document', required: true },
    versionNumber: { type: Number, default: 1 },
    fileKey: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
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



const BackgroundJobSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    jobType: { type: String, required: true },
    status: { type: String, default: 'PENDING' },
    payload: { type: String, default: null },
    errorLog: { type: String, default: null },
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

const SavedReport = mongoose.models.SavedReport || mongoose.model('SavedReport', SavedReportSchema, 'saved_reports');
exports.SavedReport = SavedReport;
const ReportSchedule = mongoose.models.ReportSchedule || mongoose.model('ReportSchedule', ReportScheduleSchema, 'report_schedules');
exports.ReportSchedule = ReportSchedule;
const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema, 'notifications');
exports.Notification = Notification;
const WhatsAppContact = mongoose.models.WhatsAppContact || mongoose.model('WhatsAppContact', WhatsAppContactSchema, 'whatsapp_contacts');
exports.WhatsAppContact = WhatsAppContact;
const WhatsAppMessageTemplate = mongoose.models.WhatsAppMessageTemplate || mongoose.model('WhatsAppMessageTemplate', WhatsAppMessageTemplateSchema, 'whatsapp_message_templates');
exports.WhatsAppMessageTemplate = WhatsAppMessageTemplate;
const WhatsAppOutboundMessage = mongoose.models.WhatsAppOutboundMessage || mongoose.model('WhatsAppOutboundMessage', WhatsAppOutboundMessageSchema, 'whatsapp_outbound_messages');
exports.WhatsAppOutboundMessage = WhatsAppOutboundMessage;
const Document = mongoose.models.Document || mongoose.model('Document', DocumentSchema, 'documents');
exports.Document = Document;
const DocumentVersion = mongoose.models.DocumentVersion || mongoose.model('DocumentVersion', DocumentVersionSchema, 'document_versions');
exports.DocumentVersion = DocumentVersion;
const BackgroundJob = mongoose.models.BackgroundJob || mongoose.model('BackgroundJob', BackgroundJobSchema, 'background_jobs');
exports.BackgroundJob = BackgroundJob;
