const mongoose = require('mongoose');
const { Schema } = mongoose;
const { randomUUID } = require('crypto');

const RoleConfigSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    companyId: { type: String, ref: 'Company', default: null }, // null = Global default, or specific Company ID
    roleKey: { type: String, required: true },
    displayName: { type: String, required: true },
    categoryKey: { type: String, required: true },
    accountLimit: { type: Number, default: 0 }, // 0 = Unlimited max accounts for this role in this business
    maxLoginLimit: { type: Number, default: 0 }, // 0 = Unlimited concurrent active logins per user in this business
    description: { type: String, default: null },
    isSystemRole: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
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

RoleConfigSchema.index({ companyId: 1, roleKey: 1 }, { unique: true });

const RoleConfig = mongoose.models.RoleConfig || mongoose.model('RoleConfig', RoleConfigSchema, 'role_configs');
exports.RoleConfig = RoleConfig;
