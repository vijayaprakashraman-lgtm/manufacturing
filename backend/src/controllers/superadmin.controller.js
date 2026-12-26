const bcrypt = require('bcryptjs');
const { Company, Location, User, AuditLog } = require('../models');

// Validation Helpers
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

const validateIndianMobile = (mobile) => {
  const cleanMobile = String(mobile || '').replace(/\D/g, '');
  const re = /^[6-9]\d{9}$/;
  return re.test(cleanMobile);
};

exports.getSuperAdminStats = async (req, res, next) => {
  try {
    const [companies, totalBranches] = await Promise.all([
      Company.find().lean(),
      Location.countDocuments({ type: 'BRANCH' }),
    ]);

    const totalBusinesses = companies.length;
    const activeBusinesses = companies.filter((c) => c.status === 'ACTIVE').length;
    const inactiveBusinesses = companies.filter((c) => c.status === 'INACTIVE' || c.status === 'DEACTIVATED').length;

    let totalAllocatedBranchLimits = 0;
    let totalUsedBranchSlots = 0;

    companies.forEach((c) => {
      totalAllocatedBranchLimits += c.branchLimit || 0;
      totalUsedBranchSlots += c.currentBranchCount || 0;
    });

    const totalAvailableBranchSlots = Math.max(0, totalAllocatedBranchLimits - totalUsedBranchSlots);

    return res.status(200).json({
      success: true,
      data: {
        totalBusinesses,
        activeBusinesses,
        inactiveBusinesses,
        totalBranches,
        totalAllocatedBranchLimits,
        totalUsedBranchSlots,
        totalAvailableBranchSlots,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getBusinesses = async (req, res, next) => {
  try {
    const { search, status, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } },
      ];
    }

    const [companies, total] = await Promise.all([
      Company.find(query)
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      Company.countDocuments(query),
    ]);

    const formattedCompanies = companies.map((c) => ({
      ...c,
      id: c.id || c._id,
      availableBranchSlots: Math.max(0, (c.branchLimit || 0) - (c.currentBranchCount || 0)),
    }));

    return res.status(200).json({
      success: true,
      data: {
        businesses: formattedCompanies,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getBusinessById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const company = await Company.findOne({ $or: [{ _id: id }, { id }] }).lean();
    if (!company) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Business not found' } });
    }

    const [branches, users] = await Promise.all([
      Location.find({ companyId: company.id || company._id }).lean(),
      User.find({ companyId: company.id || company._id }).select('-passwordHash').lean(),
    ]);

    const formattedCompany = {
      ...company,
      id: company.id || company._id,
      availableBranchSlots: Math.max(0, (company.branchLimit || 0) - (company.currentBranchCount || 0)),
      branches,
      users,
    };

    return res.status(200).json({
      success: true,
      data: formattedCompany,
    });
  } catch (error) {
    next(error);
  }
};

exports.createBusiness = async (req, res, next) => {
  try {
    const {
      name,
      code,
      email,
      mobileNumber,
      contactNumber,
      contactPerson,
      registeredAddress,
      branchLimit,
      status,
      ownerEmail,
      ownerFullName,
      ownerPassword,
    } = req.body;

    const mobile = mobileNumber || contactNumber;

    if (!name || !code || !email || !mobile || !contactPerson || branchLimit === undefined) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Business Name, Code, Email, Mobile Number, Contact Person, and Permitted Branch Count are required.' },
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Invalid business email address.' } });
    }

    if (!validateIndianMobile(mobile)) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Mobile number must be exactly 10 digits starting with 6, 7, 8, or 9.' },
      });
    }

    const parsedBranchLimit = parseInt(branchLimit, 10);
    if (isNaN(parsedBranchLimit) || parsedBranchLimit < 1) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Branch count limit must be a positive integer (minimum 1).' } });
    }

    // Check unique code & name
    const existingCompany = await Company.findOne({
      $or: [{ code: code.toUpperCase() }, { name: { $regex: `^${name.trim()}$`, $options: 'i' } }],
    });

    if (existingCompany) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'A business with this code or name already exists.' },
      });
    }

    // Optional owner validation
    if (ownerEmail) {
      if (!validateEmail(ownerEmail)) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Invalid owner email address.' } });
      }
      const existingUser = await User.findOne({ email: ownerEmail.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'A user with this owner email already exists.' } });
      }
    }

    const newCompany = await Company.create({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
      contactNumber: String(mobile).trim(),
      contactPerson: contactPerson.trim(),
      registeredAddress: registeredAddress ? registeredAddress.trim() : null,
      branchLimit: parsedBranchLimit,
      currentBranchCount: 0,
      createdById: req.user.userId,
      status: status || 'ACTIVE',
    });

    let ownerUser = null;
    if (ownerEmail && ownerPassword && ownerFullName) {
      const passwordHash = await bcrypt.hash(ownerPassword, 10);
      ownerUser = await User.create({
        email: ownerEmail.trim().toLowerCase(),
        username: ownerEmail.trim().toLowerCase(),
        passwordHash,
        fullName: ownerFullName.trim(),
        role: 'OWNER_ADMIN',
        companyId: newCompany.id,
        isActive: true,
      });
    }

    await AuditLog.create({
      userId: req.user.userId,
      action: 'CREATE_BUSINESS',
      entity: 'Company',
      entityId: newCompany.id,
      details: `Super Admin created business ${newCompany.name} (${newCompany.code}) with branch limit ${newCompany.branchLimit}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    const companyData = newCompany.toObject();
    return res.status(201).json({
      success: true,
      message: 'Business account created successfully',
      data: {
        ...companyData,
        id: newCompany.id,
        availableBranchSlots: newCompany.branchLimit,
        owner: ownerUser
          ? {
              id: ownerUser.id,
              email: ownerUser.email,
              fullName: ownerUser.fullName,
              role: ownerUser.role,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBusiness = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, mobileNumber, contactNumber, contactPerson, registeredAddress, website, taxRegistrationNo } = req.body;

    const company = await Company.findOne({ $or: [{ _id: id }, { id }] });
    if (!company) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Business not found' } });
    }

    const mobile = mobileNumber || contactNumber;

    if (email && !validateEmail(email)) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Invalid email address.' } });
    }

    if (mobile && !validateIndianMobile(mobile)) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Mobile number must be 10 digits starting with 6, 7, 8, or 9.' },
      });
    }

    const updated = await Company.findOneAndUpdate(
      { _id: company.id },
      {
        $set: {
          ...(name && { name: name.trim() }),
          ...(email && { email: email.trim().toLowerCase() }),
          ...(mobile && { contactNumber: String(mobile).trim() }),
          ...(contactPerson && { contactPerson: contactPerson.trim() }),
          ...(registeredAddress !== undefined && { registeredAddress }),
          ...(website !== undefined && { website }),
          ...(taxRegistrationNo !== undefined && { taxRegistrationNo }),
        },
      },
      { new: true }
    );

    await AuditLog.create({
      userId: req.user.userId,
      action: 'UPDATE_BUSINESS',
      entity: 'Company',
      entityId: company.id,
      details: `Updated details for business ${company.name}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(200).json({
      success: true,
      message: 'Business details updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBusinessStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACTIVE', 'INACTIVE', 'DEACTIVATED'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Status must be ACTIVE, INACTIVE, or DEACTIVATED.' },
      });
    }

    const company = await Company.findOne({ $or: [{ _id: id }, { id }] });
    if (!company) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Business not found' } });
    }

    company.status = status;
    await company.save();

    await AuditLog.create({
      userId: req.user.userId,
      action: 'UPDATE_BUSINESS_STATUS',
      entity: 'Company',
      entityId: company.id,
      details: `Super Admin set business ${company.name} status to ${status}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(200).json({
      success: true,
      message: `Business status updated to ${status} successfully`,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateBranchLimit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { branchLimit } = req.body;

    const parsedLimit = parseInt(branchLimit, 10);
    if (isNaN(parsedLimit) || parsedLimit < 1) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Branch limit must be a positive integer.' },
      });
    }

    const company = await Company.findOne({ $or: [{ _id: id }, { id }] });
    if (!company) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Business not found' } });
    }

    if (parsedLimit < company.currentBranchCount) {
      return res.status(400).json({
        success: false,
        error: {
          code: 400,
          message: `Cannot reduce branch limit to ${parsedLimit}. The business currently has ${company.currentBranchCount} branches.`,
        },
      });
    }

    const oldLimit = company.branchLimit;
    company.branchLimit = parsedLimit;
    await company.save();

    await AuditLog.create({
      userId: req.user.userId,
      action: 'UPDATE_BRANCH_LIMIT',
      entity: 'Company',
      entityId: company.id,
      details: `Super Admin changed branch limit for ${company.name} from ${oldLimit} to ${parsedLimit}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    const companyData = company.toObject();

    return res.status(200).json({
      success: true,
      message: `Branch limit updated to ${parsedLimit} successfully`,
      data: {
        ...companyData,
        id: company.id,
        availableBranchSlots: Math.max(0, company.branchLimit - company.currentBranchCount),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAuditLogs = async (req, res, next) => {
  try {
    const { page = '1', limit = '20', search } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};
    if (search) {
      query.$or = [
        { action: { $regex: search, $options: 'i' } },
        { details: { $regex: search, $options: 'i' } },
        { entity: { $regex: search, $options: 'i' } },
      ];
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('userId', 'fullName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getRoles = async (req, res, next) => {
  try {
    const { companyId } = req.query;
    const targetCompanyId = companyId || (req.user?.role !== 'SUPER_ADMIN' ? req.user?.companyId : null);

    const { RoleConfig, User } = require('../models');
    const { ensureRoleConfigsExist } = require('../utils/initSuperAdmin');
    await ensureRoleConfigsExist(targetCompanyId || null);

    const query = {};
    if (targetCompanyId) {
      query.$or = [{ companyId: targetCompanyId }, { companyId: null }];
    }

    const roles = await RoleConfig.find(query).sort({ createdAt: 1 }).lean();

    const userMatch = { isActive: true };
    if (targetCompanyId) {
      userMatch.companyId = targetCompanyId;
    }

    const activeUserCounts = await User.aggregate([
      { $match: userMatch },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    activeUserCounts.forEach((c) => {
      if (c._id) countMap[c._id] = c.count;
    });

    const roleMap = new Map();
    roles.forEach((r) => {
      const key = r.roleKey;
      if (!roleMap.has(key) || r.companyId === targetCompanyId) {
        roleMap.set(key, r);
      }
    });

    const includeInactive = req.query.includeInactive === 'true';

    const roleList = Array.from(roleMap.values())
      .filter((r) => r.roleKey !== 'SUPER_ADMIN')
      .filter((r) => includeInactive || r.isActive !== false)
      .map((r) => ({
        ...r,
        id: r.id || r._id,
        activeUserCount: countMap[r.roleKey] || 0,
      }));

    return res.status(200).json({
      success: true,
      data: { roles: roleList },
    });
  } catch (error) {
    next(error);
  }
};

exports.createRole = async (req, res, next) => {
  try {
    const { companyId, roleKey, displayName, categoryKey, accountLimit, maxLoginLimit, description } = req.body;
    if (!displayName) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Display Name is required.' } });
    }

    const targetCompanyId = companyId || (req.user?.role !== 'SUPER_ADMIN' ? req.user?.companyId : null);

    const { RoleConfig } = require('../models');

    const cleanKey = (roleKey || displayName)
      .toUpperCase()
      .trim()
      .replace(/[^A-Z0-9]/g, '_')
      .replace(/_+/g, '_');

    if (cleanKey === 'SUPER_ADMIN') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Super Admin role cannot be created or duplicated.' } });
    }

    const existing = await RoleConfig.findOne({ companyId: targetCompanyId || null, roleKey: cleanKey });
    if (existing) {
      return res.status(400).json({ success: false, error: { code: 400, message: `Role '${displayName}' (${cleanKey}) already configured for this business.` } });
    }

    const newRole = await RoleConfig.create({
      companyId: targetCompanyId || null,
      roleKey: cleanKey,
      displayName: displayName.trim(),
      categoryKey: (categoryKey || cleanKey).toUpperCase().trim(),
      accountLimit: parseInt(accountLimit || 0, 10),
      maxLoginLimit: parseInt(maxLoginLimit || 0, 10),
      description: description || null,
      isSystemRole: false,
      createdById: req.user?.userId,
    });

    return res.status(201).json({
      success: true,
      message: 'New role created successfully',
      data: { role: newRole },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { displayName, accountLimit, maxLoginLimit, description, isActive } = req.body;
    const { RoleConfig } = require('../models');

    const roleConfig = await RoleConfig.findOne({ $or: [{ _id: id }, { id: id }, { roleKey: id }] });
    if (!roleConfig) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Role configuration not found.' } });
    }

    const updates = {};
    if (displayName) updates.displayName = displayName.trim();
    if (accountLimit !== undefined) updates.accountLimit = parseInt(accountLimit, 10);
    if (maxLoginLimit !== undefined) updates.maxLoginLimit = parseInt(maxLoginLimit, 10);
    if (description !== undefined) updates.description = description;
    if (isActive !== undefined) updates.isActive = Boolean(isActive);

    const updated = await RoleConfig.findOneAndUpdate(
      { _id: roleConfig._id },
      { $set: updates },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Role configuration updated successfully',
      data: { role: updated },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { RoleConfig, User } = require('../models');

    const roleConfig = await RoleConfig.findOne({ $or: [{ _id: id }, { id: id }, { roleKey: id }] });
    if (!roleConfig) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Role not found.' } });
    }

    if (roleConfig.isSystemRole) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'System core roles cannot be deleted.' } });
    }

    const assignedCount = await User.countDocuments({ role: roleConfig.roleKey });
    if (assignedCount > 0) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: `Cannot delete role '${roleConfig.displayName}'. It is assigned to ${assignedCount} active users.` },
      });
    }

    await RoleConfig.deleteOne({ _id: roleConfig._id });

    return res.status(200).json({
      success: true,
      message: `Role '${roleConfig.displayName}' deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};
