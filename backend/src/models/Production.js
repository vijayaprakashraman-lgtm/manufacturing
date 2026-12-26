const mongoose = require('mongoose');
const { Schema, Document, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const Priority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT'
};
exports.Priority = Priority;

const PlanStatus = {
  DRAFT: 'DRAFT',
  PENDING_CREATION_APPROVAL: 'PENDING_CREATION_APPROVAL',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};
exports.PlanStatus = PlanStatus;

const OrderStatus = {
  DRAFT: 'DRAFT',
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};
exports.OrderStatus = OrderStatus;

const BatchExecutionStatus = {
  PLANNED: 'PLANNED',
  MATERIAL_ISSUED: 'MATERIAL_ISSUED',
  IN_PROGRESS: 'IN_PROGRESS',
  PAUSED: 'PAUSED',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};
exports.BatchExecutionStatus = BatchExecutionStatus;

const ReportStatus = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};
exports.ReportStatus = ReportStatus;

const ProductionStatus = {
  PLANNED: 'PLANNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};
exports.ProductionStatus = ProductionStatus;



const ProductionPlanSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    planNumber: { type: String, required: true, unique: true },
    locationId: { type: String, ref: 'Location', required: true },
    plannedDate: { type: Date, default: Date.now },
    expectedStartTime: { type: Date, default: null },
    expectedCompletionTime: { type: Date, default: null },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },

    targetQuantity: { type: Number, required: true },
    outputUnitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    priority: { type: String, enum: Object.values(Priority), default: 'NORMAL' },
    instructions: { type: String, default: null },
    assignedWorkerId: { type: String, ref: 'Employee', default: null },
    createdById: { type: String, ref: 'User', default: null },
    creatorRole: { type: String, default: null },
    rejectionReason: { type: String, default: null },
    status: { type: String, enum: Object.values(PlanStatus), default: 'DRAFT' },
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

ProductionPlanSchema.index({ locationId: 1 });
ProductionPlanSchema.index({ status: 1 });



const ProductionOrderSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    orderNumber: { type: String, required: true, unique: true },
    planId: { type: String, ref: 'ProductionPlan', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },

    targetQuantity: { type: Number, required: true },
    plannedStartDate: { type: Date, required: true },
    plannedEndDate: { type: Date, required: true },
    priority: { type: String, enum: Object.values(Priority), default: 'NORMAL' },
    supervisorId: { type: String, ref: 'User', default: null },
    status: { type: String, enum: Object.values(OrderStatus), default: 'DRAFT' },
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

ProductionOrderSchema.index({ status: 1 });



const ProductionTeamSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    teamName: { type: String, required: true },
    locationId: { type: String, ref: 'Location', required: true },
    teamLeaderId: { type: String, ref: 'Employee', default: null },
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



const ProductionTeamMemberSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    teamId: { type: String, ref: 'ProductionTeam', required: true },
    employeeId: { type: String, ref: 'Employee', required: true },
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

ProductionTeamMemberSchema.index({ teamId: 1, employeeId: 1 }, { unique: true });



const ProductionAssignmentSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    productionOrderId: { type: String, ref: 'ProductionOrder', required: true },
    employeeId: { type: String, ref: 'Employee', default: null },
    teamId: { type: String, ref: 'ProductionTeam', default: null },
    taskDescription: { type: String, default: null },
    expectedStartTime: { type: Date, default: null },
    expectedEndTime: { type: Date, default: null },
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



const ProductionBatchModelSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    batchNumber: { type: String, required: true, unique: true },
    productionOrderId: { type: String, ref: 'ProductionOrder', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    productId: { type: String, ref: 'Product', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },

    plannedQuantity: { type: Number, required: true },
    actualQuantity: { type: Number, default: 0.0 },
    actualStartTime: { type: Date, default: null },
    actualEndTime: { type: Date, default: null },
    supervisorId: { type: String, ref: 'User', default: null },
    // Worker work-session tracking (Start Work -> Break/Resume -> End Task)
    workStatus: { type: String, enum: ['NOT_STARTED', 'WORKING', 'ON_BREAK', 'ENDED'], default: 'NOT_STARTED' },
    workStartTime: { type: Date, default: null },
    workEndTime: { type: Date, default: null },
    workSegmentStart: { type: Date, default: null },
    breakStartTime: { type: Date, default: null },
    totalWorkMinutes: { type: Number, default: 0 },
    totalBreakMinutes: { type: Number, default: 0 },
    breakCount: { type: Number, default: 0 },
    breaks: [
      {
        startedAt: { type: Date, required: true },
        endedAt: { type: Date, default: null },
        durationMinutes: { type: Number, default: 0 },
      },
    ],
    workedByUserId: { type: String, ref: 'User', default: null },
    status: { type: String, enum: Object.values(BatchExecutionStatus), default: 'PLANNED' },
    rejectionReason: { type: String, default: null },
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

ProductionBatchModelSchema.index({ status: 1 });



const MaterialIssueSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    issueNumber: { type: String, required: true, unique: true },
    batchId: { type: String, ref: 'ProductionBatchModel', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    issuedById: { type: String, ref: 'User', default: null },
    issueDate: { type: Date, default: Date.now },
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



const MaterialIssueItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    issueId: { type: String, ref: 'MaterialIssue', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', required: true },
    issuedQuantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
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



const MaterialReturnSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    returnNumber: { type: String, required: true, unique: true },
    batchId: { type: String, ref: 'ProductionBatchModel', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    returnedById: { type: String, ref: 'User', default: null },
    returnDate: { type: Date, default: Date.now },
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



const MaterialReturnItemSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    returnId: { type: String, ref: 'MaterialReturn', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', required: true },
    returnedQuantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    reason: { type: String, default: null },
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



const ProductionWorkSessionSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    assignmentId: { type: String, ref: 'ProductionAssignment', required: true },
    employeeId: { type: String, ref: 'Employee', required: true },
    startTime: { type: Date, default: Date.now },
    pauseTime: { type: Date, default: null },
    resumeTime: { type: Date, default: null },
    endTime: { type: Date, default: null },
    activeMinutes: { type: Number, default: 0 },
    notes: { type: String, default: null },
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



const ProductionOutputReportSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    reportNumber: { type: String, required: true, unique: true },
    batchId: { type: String, ref: 'ProductionBatchModel', required: true },
    variantId: { type: String, ref: 'ProductVariant', default: null },
    employeeId: { type: String, ref: 'Employee', default: null },
    outputQuantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    reportDate: { type: Date, default: Date.now },
    status: { type: String, enum: Object.values(ReportStatus), default: 'SUBMITTED' },
    reviewedById: { type: String, ref: 'User', default: null },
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



const ProductionWastageReportSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    batchId: { type: String, ref: 'ProductionBatchModel', required: true },
    rawMaterialId: { type: String, ref: 'RawMaterial', default: null },
    quantity: { type: Number, required: true },
    unitId: { type: String, ref: 'UnitOfMeasurement', default: null },
    category: { type: String, default: 'MATERIAL_WASTAGE' },
    reason: { type: String, required: true },
    reportedById: { type: String, ref: 'Employee', default: null },
    reviewStatus: { type: String, enum: Object.values(ReportStatus), default: 'SUBMITTED' },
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



const ProductionBatchSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    batchNumber: { type: String, required: true, unique: true },
    productId: { type: String, ref: 'Product', required: true },
    locationId: { type: String, ref: 'Location', required: true },
    quantity: { type: Number, required: true },
    status: { type: String, enum: Object.values(ProductionStatus), default: 'PLANNED' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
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



const ProductionWorkerSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    batchId: { type: String, ref: 'ProductionBatch', required: true },
    userId: { type: String, ref: 'User', required: true },
    roleInBatch: { type: String, default: null },
    outputCount: { type: Number, default: 0 },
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

ProductionWorkerSchema.index({ batchId: 1, userId: 1 }, { unique: true });

const ProductionPlan = mongoose.models.ProductionPlan || mongoose.model('ProductionPlan', ProductionPlanSchema, 'production_plans');
exports.ProductionPlan = ProductionPlan;
const ProductionOrder = mongoose.models.ProductionOrder || mongoose.model('ProductionOrder', ProductionOrderSchema, 'production_orders');
exports.ProductionOrder = ProductionOrder;
const ProductionTeam = mongoose.models.ProductionTeam || mongoose.model('ProductionTeam', ProductionTeamSchema, 'production_teams');
exports.ProductionTeam = ProductionTeam;
const ProductionTeamMember = mongoose.models.ProductionTeamMember || mongoose.model('ProductionTeamMember', ProductionTeamMemberSchema, 'production_team_members');
exports.ProductionTeamMember = ProductionTeamMember;
const ProductionAssignment = mongoose.models.ProductionAssignment || mongoose.model('ProductionAssignment', ProductionAssignmentSchema, 'production_assignments');
exports.ProductionAssignment = ProductionAssignment;
const ProductionBatchModel = mongoose.models.ProductionBatchModel || mongoose.model('ProductionBatchModel', ProductionBatchModelSchema, 'production_batches_exec');
exports.ProductionBatchModel = ProductionBatchModel;
const MaterialIssue = mongoose.models.MaterialIssue || mongoose.model('MaterialIssue', MaterialIssueSchema, 'material_issues');
exports.MaterialIssue = MaterialIssue;
const MaterialIssueItem = mongoose.models.MaterialIssueItem || mongoose.model('MaterialIssueItem', MaterialIssueItemSchema, 'material_issue_items');
exports.MaterialIssueItem = MaterialIssueItem;
const MaterialReturn = mongoose.models.MaterialReturn || mongoose.model('MaterialReturn', MaterialReturnSchema, 'material_returns');
exports.MaterialReturn = MaterialReturn;
const MaterialReturnItem = mongoose.models.MaterialReturnItem || mongoose.model('MaterialReturnItem', MaterialReturnItemSchema, 'material_return_items');
exports.MaterialReturnItem = MaterialReturnItem;
const ProductionWorkSession = mongoose.models.ProductionWorkSession || mongoose.model('ProductionWorkSession', ProductionWorkSessionSchema, 'production_work_sessions');
exports.ProductionWorkSession = ProductionWorkSession;
const ProductionOutputReport = mongoose.models.ProductionOutputReport || mongoose.model('ProductionOutputReport', ProductionOutputReportSchema, 'production_output_reports');
exports.ProductionOutputReport = ProductionOutputReport;
const ProductionWastageReport = mongoose.models.ProductionWastageReport || mongoose.model('ProductionWastageReport', ProductionWastageReportSchema, 'production_wastage_reports');
exports.ProductionWastageReport = ProductionWastageReport;
const ProductionBatch = mongoose.models.ProductionBatch || mongoose.model('ProductionBatch', ProductionBatchSchema, 'production_batches');
exports.ProductionBatch = ProductionBatch;
const ProductionWorker = mongoose.models.ProductionWorker || mongoose.model('ProductionWorker', ProductionWorkerSchema, 'production_workers');
exports.ProductionWorker = ProductionWorker;
