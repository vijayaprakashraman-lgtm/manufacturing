const bcrypt = require('bcryptjs');
const { ENV } = require('../config/env');
const { User, AuditLog } = require('../models');

async function ensureSuperAdminExists() {
  try {
    await ensureRoleConfigsExist();
    await syncEmployeeUserRoles();
    const existingSuperAdmin = await User.findOne({ role: 'SUPER_ADMIN' });
    if (existingSuperAdmin) {
      console.log(`[SuperAdmin Init] Existing Super Admin account verified: ${existingSuperAdmin.email}. No action required.`);
      return existingSuperAdmin;
    }

    const email = ENV.SUPER_ADMIN_USERNAME || 'superadmin@villzone.com';
    const password = ENV.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';

    if (!email || !password) {
      console.warn('[SuperAdmin Init Warning] SUPER_ADMIN_USERNAME or SUPER_ADMIN_PASSWORD missing in environment.');
      return null;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const superAdmin = await User.create({
      email,
      username: 'superadmin',
      passwordHash,
      fullName: 'Super Administrator',
      role: 'SUPER_ADMIN',
      isActive: true,
      companyId: null,
    });

    await AuditLog.create({
      userId: superAdmin.id,
      action: 'SYSTEM_SUPERADMIN_INIT',
      entity: 'User',
      entityId: superAdmin.id,
      details: `Initialized Super Admin account: ${email}`,
      ipAddress: '127.0.0.1',
    });

    console.log(`[SuperAdmin Init] Created Super Admin account: ${email}`);
    await syncEmployeeUserRoles();
    return superAdmin;
  } catch (error) {
    console.error('[SuperAdmin Init Error]', error.message);
  }
}

async function syncEmployeeUserRoles() {
  try {
    const { Employee, User } = require('../models');
    const employees = await Employee.find({ userId: { $ne: null } }).lean();
    for (const emp of employees) {
      if (emp.category && emp.category !== 'OTHER_STAFF' && emp.userId) {
        await User.updateOne(
          { _id: emp.userId },
          {
            $set: {
              role: emp.category,
              fullName: emp.fullName,
              ...(emp.email ? { email: emp.email } : {}),
              ...(emp.companyId ? { companyId: emp.companyId } : {}),
              ...(emp.locationId ? { locationId: emp.locationId } : {}),
            },
          }
        );
      }
    }
  } catch (err) {
    console.error('[Employee User Role Sync Error]', err.message);
  }
}

async function ensureRoleConfigsExist(companyId = null) {
  try {
    const { RoleConfig } = require('../models');
    const DEFAULT_ROLES = [
      { companyId, roleKey: 'SUPER_ADMIN', displayName: 'Super Administrator', categoryKey: 'SUPER_ADMIN', isSystemRole: true, accountLimit: 0, maxLoginLimit: 0, description: 'Full system-wide administrative control' },
      { companyId, roleKey: 'OWNER_ADMIN', displayName: 'Business Owner / Admin', categoryKey: 'OWNER_ADMIN', isSystemRole: true, accountLimit: 0, maxLoginLimit: 0, description: 'Business owner with full company management rights' },
      { companyId, roleKey: 'BRANCH_MANAGER', displayName: 'Branch Manager', categoryKey: 'BRANCH_MANAGER', isSystemRole: false, accountLimit: 0, maxLoginLimit: 0, description: 'Manages branch operations, stock, and staff' },
      { companyId, roleKey: 'INVENTORY_MANAGER', displayName: 'Inventory Manager', categoryKey: 'INVENTORY_MANAGER', isSystemRole: false, accountLimit: 0, maxLoginLimit: 0, description: 'Handles stock management, goods receipts, material issuance, and transfers' },
      { companyId, roleKey: 'PRODUCTION_WORKER', displayName: 'Production Worker', categoryKey: 'PRODUCTION_WORKER', isSystemRole: false, accountLimit: 0, maxLoginLimit: 0, description: 'Handles manufacturing and production task execution' },
      { companyId, roleKey: 'MARKETING_EMPLOYEE', displayName: 'Marketing Employee', categoryKey: 'MARKETING_EMPLOYEE', isSystemRole: false, accountLimit: 0, maxLoginLimit: 0, description: 'Single-screen sales, invoicing, customer & lead management' },
      { companyId, roleKey: 'OTHER_STAFF', displayName: 'Other Staff', categoryKey: 'OTHER_STAFF', isSystemRole: false, accountLimit: 0, maxLoginLimit: 0, description: 'General staff and support employees' },
    ];

    for (const r of DEFAULT_ROLES) {
      const exists = await RoleConfig.findOne({ companyId, roleKey: r.roleKey });
      if (!exists) {
        await RoleConfig.create(r);
      }
    }
  } catch (err) {
    console.error('[RoleConfig Seed Error]', err.message);
  }
}

module.exports = { ensureSuperAdminExists, syncEmployeeUserRoles, ensureRoleConfigsExist };
