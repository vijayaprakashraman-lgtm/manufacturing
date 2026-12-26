const mongoose = require('mongoose');
const { Schema, Model } = require('mongoose');
const { randomUUID } = require('crypto');

const UserRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OWNER_ADMIN: 'OWNER_ADMIN',
  BRANCH_MANAGER: 'BRANCH_MANAGER',
  PRODUCTION_WORKER: 'PRODUCTION_WORKER',
  MARKETING_EMPLOYEE: 'MARKETING_EMPLOYEE'
};
exports.UserRole = UserRole;



const UserSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    email: { type: String, required: true, unique: true },
    username: { type: String, unique: true, sparse: true, default: null },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true },
    role: { type: String, required: true },
    companyId: { type: String, ref: 'Company', default: null },
    locationId: { type: String, ref: 'Location', default: null },
    canManageStaff: { type: Boolean, default: false },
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

UserSchema.virtual('location', {
  ref: 'Location',
  localField: 'locationId',
  foreignField: '_id',
  justOne: true,
});



const RefreshSessionSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    userId: { type: String, ref: 'User', required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null },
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



const PasswordResetTokenSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    userId: { type: String, ref: 'User', required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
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



const AuditLogSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    userId: { type: String, ref: 'User', default: null },
    action: { type: String, required: true },
    entity: { type: String, required: true },
    entityId: { type: String, default: null },
    details: { type: String, default: null },
    ipAddress: { type: String, default: null },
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

const User = mongoose.models.User || mongoose.model('User', UserSchema, 'users');
exports.User = User;
const RefreshSession = mongoose.models.RefreshSession || mongoose.model('RefreshSession', RefreshSessionSchema, 'refresh_sessions');
exports.RefreshSession = RefreshSession;
const PasswordResetToken = mongoose.models.PasswordResetToken || mongoose.model('PasswordResetToken', PasswordResetTokenSchema, 'password_reset_tokens');
exports.PasswordResetToken = PasswordResetToken;
const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema, 'audit_logs');
exports.AuditLog = AuditLog;
