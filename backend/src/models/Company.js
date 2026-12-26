const mongoose = require('mongoose');
const { Schema, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const LocationType = {
  CENTRAL_FACTORY: 'CENTRAL_FACTORY',
  BRANCH: 'BRANCH'
};
exports.LocationType = LocationType;

const EmployeeCategory = {
  PRODUCTION_WORKER: 'PRODUCTION_WORKER',
  MARKETING_EMPLOYEE: 'MARKETING_EMPLOYEE',
  BRANCH_MANAGER: 'BRANCH_MANAGER',
  OTHER_STAFF: 'OTHER_STAFF'
};
exports.EmployeeCategory = EmployeeCategory;

const EmploymentStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ON_LEAVE: 'ON_LEAVE',
  TERMINATED: 'TERMINATED'
};
exports.EmploymentStatus = EmploymentStatus;



const CompanySchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    logoUrl: { type: String, default: null },
    registeredAddress: { type: String, default: null },
    contactNumber: { type: String, default: null },
    email: { type: String, default: null },
    website: { type: String, default: null },
    contactPerson: { type: String, default: null },
    taxRegistrationNo: { type: String, default: null },
    branchLimit: { type: Number, default: 1, min: 1 },
    currentBranchCount: { type: Number, default: 0, min: 0 },
    createdById: { type: String, ref: 'User', default: null },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'DEACTIVATED'], default: 'ACTIVE' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id;
        ret.availableBranchSlots = Math.max(0, (ret.branchLimit || 0) - (ret.currentBranchCount || 0));
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

CompanySchema.virtual('availableBranchSlots').get(function () {
  return Math.max(0, (this.branchLimit || 0) - (this.currentBranchCount || 0));
});



const LocationSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null },
    name: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    type: { type: String, enum: Object.values(LocationType), required: true },
    address: { type: String, default: null },
    city: { type: String, default: null },
    state: { type: String, default: null },
    postalCode: { type: String, default: null },
    country: { type: String, default: null },
    contactNumber: { type: String, default: null },
    email: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    managerId: { type: String, ref: 'User', default: null },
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



const EmployeeSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    employeeId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    profilePhoto: { type: String, default: null },
    phoneNumber: { type: String, default: null },
    email: { type: String, default: null },
    address: { type: String, default: null },
    dateOfBirth: { type: Date, default: null },
    dateOfJoining: { type: Date, default: Date.now },
    category: { type: String, required: true },
    status: { type: String, enum: Object.values(EmploymentStatus), default: 'ACTIVE' },
    designation: { type: String, default: null },
    emergencyContactName: { type: String, default: null },
    emergencyContactPhone: { type: String, default: null },
    notes: { type: String, default: null },
    monthlyTarget: { type: Number, default: 0 },
    achievedTarget: { type: Number, default: 0 },
    targetMonth: { type: String, default: null },
    companyId: { type: String, ref: 'Company', default: null },
    locationId: { type: String, ref: 'Location', default: null },
    userId: { type: String, ref: 'User', index: { unique: true, sparse: true } },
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

EmployeeSchema.index({ phoneNumber: 1 });
EmployeeSchema.index({ locationId: 1 });
EmployeeSchema.index({ category: 1 });
EmployeeSchema.index({ status: 1 });

const Company = mongoose.models.Company || mongoose.model('Company', CompanySchema, 'companies');
exports.Company = Company;
const Location = mongoose.models.Location || mongoose.model('Location', LocationSchema, 'locations');
exports.Location = Location;
const Employee = mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema, 'employees');
exports.Employee = Employee;
