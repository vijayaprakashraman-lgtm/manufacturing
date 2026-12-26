const mongoose = require('mongoose');
const { Schema, Document, Model } = require('mongoose');
const { randomUUID } = require('crypto');
const { ReportStatus } = require('./Production');

const ProspectStatus = {
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  INTERESTED: 'INTERESTED',
  FOLLOW_UP_REQUIRED: 'FOLLOW_UP_REQUIRED',
  CONVERTED: 'CONVERTED',
  NOT_INTERESTED: 'NOT_INTERESTED',
  INACTIVE: 'INACTIVE'
};
exports.ProspectStatus = ProspectStatus;

const VisitOutcome = {
  SUCCESSFUL: 'SUCCESSFUL',
  INTERESTED: 'INTERESTED',
  ORDER_RECEIVED: 'ORDER_RECEIVED',
  FOLLOW_UP_REQUIRED: 'FOLLOW_UP_REQUIRED',
  NOT_INTERESTED: 'NOT_INTERESTED',
  SHOP_CLOSED: 'SHOP_CLOSED',
  CONTACT_UNAVAILABLE: 'CONTACT_UNAVAILABLE'
};
exports.VisitOutcome = VisitOutcome;

const FollowUpStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  RESCHEDULED: 'RESCHEDULED',
  CANCELLED: 'CANCELLED',
  OVERDUE: 'OVERDUE'
};
exports.FollowUpStatus = FollowUpStatus;



const MarketingAreaSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    areaCode: { type: String, required: true, unique: true },
    areaName: { type: String, required: true },
    description: { type: String, default: null },
    locationId: { type: String, ref: 'Location', required: true },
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



const MarketingProspectSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    prospectCode: { type: String, required: true, unique: true },
    shopName: { type: String, required: true },
    contactPerson: { type: String, default: null },
    mobileNumber: { type: String, default: null },
    employeeId: { type: String, ref: 'Employee', default: null },
    email: { type: String, default: null },
    address: { type: String, default: null },
    areaId: { type: String, ref: 'MarketingArea', default: null },
    locationId: { type: String, ref: 'Location', required: true },
    status: { type: String, enum: Object.values(ProspectStatus), default: 'NEW' },
    notes: { type: String, default: null },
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



const MarketingVisitSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    visitNumber: { type: String, required: true, unique: true },
    employeeId: { type: String, ref: 'Employee', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    areaId: { type: String, ref: 'MarketingArea', default: null },
    prospectId: { type: String, ref: 'MarketingProspect', default: null },
    customerId: { type: String, ref: 'Customer', default: null },
    shopName: { type: String, required: true },
    visitDate: { type: Date, default: Date.now },
    purpose: { type: String, default: 'NEW_SHOP_INTRODUCTION' },
    outcome: { type: String, enum: Object.values(VisitOutcome), default: 'INTERESTED' },
    notes: { type: String, default: null },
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



const MarketingDailyReportSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    employeeId: { type: String, ref: 'Employee', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    workDate: { type: Date, default: Date.now },
    plannedVisits: { type: Number, default: 5 },
    completedVisits: { type: Number, default: 0 },
    newProspects: { type: Number, default: 0 },
    ordersGenerated: { type: Number, default: 0 },
    notes: { type: String, default: null },
    status: { type: String, enum: Object.values(ReportStatus), default: 'SUBMITTED' },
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



const MarketingTargetSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    employeeId: { type: String, ref: 'Employee', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    targetPeriod: { type: String, default: 'MONTHLY' },
    targetCategory: { type: String, default: 'VISITS' },
    targetValue: { type: Number, required: true },
    achievedValue: { type: Number, default: 0.0 },
    assignedById: { type: String, ref: 'User', default: null },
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



const MarketingFollowUpSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    prospectId: { type: String, ref: 'MarketingProspect', default: null },
    customerId: { type: String, ref: 'Customer', default: null },
    employeeId: { type: String, ref: 'Employee', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    visitId: { type: String, ref: 'MarketingVisit', default: null },
    followUpDate: { type: Date, required: true },
    purpose: { type: String, required: true },
    status: { type: String, enum: Object.values(FollowUpStatus), default: 'PENDING' },
    notes: { type: String, default: null },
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



const MarketingLeadSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyName: { type: String, required: true },
    contactName: { type: String, required: true },
    email: { type: String, default: null },
    phone: { type: String, default: null },
    status: { type: String, default: 'NEW' },
    assignedToId: { type: String, ref: 'User', default: null },
    notes: { type: String, default: null },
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

const MarketingArea = mongoose.models.MarketingArea || mongoose.model('MarketingArea', MarketingAreaSchema, 'marketing_areas');
exports.MarketingArea = MarketingArea;
const MarketingProspect = mongoose.models.MarketingProspect || mongoose.model('MarketingProspect', MarketingProspectSchema, 'marketing_prospects');
exports.MarketingProspect = MarketingProspect;
const MarketingVisit = mongoose.models.MarketingVisit || mongoose.model('MarketingVisit', MarketingVisitSchema, 'marketing_visits');
exports.MarketingVisit = MarketingVisit;
const MarketingDailyReport = mongoose.models.MarketingDailyReport || mongoose.model('MarketingDailyReport', MarketingDailyReportSchema, 'marketing_daily_reports');
exports.MarketingDailyReport = MarketingDailyReport;
const MarketingTarget = mongoose.models.MarketingTarget || mongoose.model('MarketingTarget', MarketingTargetSchema, 'marketing_targets');
exports.MarketingTarget = MarketingTarget;
const MarketingFollowUp = mongoose.models.MarketingFollowUp || mongoose.model('MarketingFollowUp', MarketingFollowUpSchema, 'marketing_follow_ups');
exports.MarketingFollowUp = MarketingFollowUp;
const MarketingLead = mongoose.models.MarketingLead || mongoose.model('MarketingLead', MarketingLeadSchema, 'marketing_leads');
exports.MarketingLead = MarketingLead;
