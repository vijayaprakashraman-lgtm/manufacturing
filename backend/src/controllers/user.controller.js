const bcrypt = require('bcryptjs');
const { User, AuditLog } = require('../models');

exports.getUsers = async (req, res, next) => {
  try {
    const { role, locationId, companyId, search, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    // Tenant Isolation
    if (req.user?.role !== 'SUPER_ADMIN') {
      if (req.user?.companyId) {
        query.companyId = req.user.companyId;
      }
    } else if (companyId) {
      query.companyId = companyId;
    }

    if (role) {
      query.role = role;
    }

    if (locationId) {
      query.locationId = locationId;
    } else if (req.user?.role === 'BRANCH_MANAGER') {
      query.locationId = req.user.locationId;
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .populate('location')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      User.countDocuments(query),
    ]);

    const sanitizedUsers = users.map(({ passwordHash, ...u }) => ({
      ...u,
      id: u.id || u._id,
    }));

    return res.status(200).json({
      success: true,
      data: {
        users: sanitizedUsers,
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

exports.createUser = async (req, res, next) => {
  try {
    const { email, username, password, fullName, role, locationId, companyId } = req.body;

    if (!email || !password || !fullName || !role) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Email, password, full name, and role are required.' },
      });
    }

    if (role === 'SUPER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'Only Super Admin can create Super Admin accounts.' },
      });
    }

    let targetCompanyId = req.user?.companyId;
    if (req.user?.role === 'SUPER_ADMIN') {
      targetCompanyId = companyId || req.user?.companyId || null;
    }

    if (req.user?.role !== 'SUPER_ADMIN' && role === 'OWNER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'Only Super Admin can create Owner Admin accounts.' },
      });
    }

    if (req.user?.role === 'BRANCH_MANAGER') {
      if (!req.user.canManageStaff) {
        return res.status(403).json({
          success: false,
          error: { code: 403, message: 'Staff creation permission not granted by Owner.' },
        });
      }
      if (locationId && locationId !== req.user.locationId) {
        return res.status(403).json({
          success: false,
          error: { code: 403, message: 'Branch managers can only create staff for their assigned location.' },
        });
      }
      if (role !== 'PRODUCTION_WORKER' && role !== 'MARKETING_EMPLOYEE') {
        return res.status(403).json({
          success: false,
          error: { code: 403, message: 'Branch managers can only create workers or marketing staff.' },
        });
      }
    }

    // Check Role Account Limit per business
    const { RoleConfig, User } = require('../models');
    let roleConfig = await RoleConfig.findOne({ companyId: targetCompanyId, roleKey: role });
    if (!roleConfig) {
      roleConfig = await RoleConfig.findOne({ companyId: null, roleKey: role });
    }

    if (roleConfig && roleConfig.accountLimit > 0) {
      const activeCount = await User.countDocuments({ companyId: targetCompanyId, role, isActive: true });
      if (activeCount >= roleConfig.accountLimit) {
        return res.status(400).json({
          success: false,
          error: {
            code: 400,
            message: `Account limit reached for role '${roleConfig.displayName || role}' in this business. Maximum allowed active accounts: ${roleConfig.accountLimit}`,
          },
        });
      }
    }

    const { validateEmailAddress, validatePersonName } = require('../middleware/validation.middleware');

    const emailVal = validateEmailAddress(email);
    if (!emailVal.isValid) {
      return res.status(400).json({ success: false, error: { code: 400, message: emailVal.message } });
    }

    const nameVal = validatePersonName(fullName, 'Full Name');
    if (!nameVal.isValid) {
      return res.status(400).json({ success: false, error: { code: 400, message: nameVal.message } });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Password must be at least 8 characters long.' } });
    }

    const orConditions = [{ email: email.toLowerCase() }];
    if (username) orConditions.push({ username: username.toLowerCase() });

    const existingUser = await User.findOne({ $or: orConditions });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'User with this email or username already exists.' },
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email: email.toLowerCase(),
      username: username ? username.toLowerCase() : null,
      passwordHash,
      fullName,
      role,
      companyId: targetCompanyId,
      locationId: locationId || null,
    });

    await AuditLog.create({
      userId: req.user?.userId,
      action: 'CREATE_USER',
      entity: 'User',
      entityId: newUser.id,
      details: `Created user ${newUser.email} with role ${newUser.role}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    const userObj = newUser.toObject();
    const { passwordHash: _, ...sanitized } = userObj;

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: sanitized,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, email, username, role, locationId, isActive } = req.body;

    const user = await User.findOne({ $or: [{ _id: id }, { id }] });
    if (!user) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'User not found' } });
    }

    if (req.user?.role !== 'SUPER_ADMIN') {
      const userCompanyId = user.companyId ? String(user.companyId) : null;
      const reqCompanyId = req.user?.companyId ? String(req.user.companyId) : null;

      if (userCompanyId && reqCompanyId && userCompanyId !== reqCompanyId) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
      }

      if (req.user?.role === 'BRANCH_MANAGER' && (user.locationId !== req.user.locationId || user.role === 'OWNER_ADMIN')) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Cannot modify this user.' } });
      }

      if (!userCompanyId && reqCompanyId) {
        await User.updateOne({ _id: user.id }, { $set: { companyId: reqCompanyId } });
      }
    }

    const updated = await User.findOneAndUpdate(
      { _id: user.id },
      {
        $set: {
          ...(fullName && { fullName }),
          ...(email && { email }),
          ...(username !== undefined && { username }),
          ...(role && (req.user?.role === 'OWNER_ADMIN' || req.user?.role === 'SUPER_ADMIN') && { role }),
          ...(locationId !== undefined && { locationId }),
          ...(isActive !== undefined && { isActive }),
        },
      },
      { new: true }
    ).populate('location');

    if (!updated) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'User not found' } });
    }

    await AuditLog.create({
      userId: req.user?.userId,
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: updated.id,
      details: `Updated user ${updated.email}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    const userObj = updated.toObject();
    const { passwordHash: _, ...sanitized } = userObj;

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: sanitized,
    });
  } catch (error) {
    next(error);
  }
};

exports.adminResetPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newPassword, username } = req.body;

    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'New password must be at least 8 characters long' } });
    }

    const user = await User.findOne({ $or: [{ _id: id }, { id }] });
    if (!user) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'User not found' } });
    }

    // Only a Super Admin may reset another Super Admin's credentials.
    if (user.role === 'SUPER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only Super Admin can reset a Super Admin password.' } });
    }

    if (req.user?.role !== 'SUPER_ADMIN') {
      const userCompanyId = user.companyId ? String(user.companyId) : null;
      const reqCompanyId = req.user?.companyId ? String(req.user.companyId) : null;

      if (userCompanyId && reqCompanyId && userCompanyId !== reqCompanyId) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
      }

      if (!userCompanyId && reqCompanyId) {
        await User.updateOne({ _id: user.id }, { $set: { companyId: reqCompanyId } });
      }
    }

    const cleanUsername = username !== undefined ? (username ? String(username).trim().toLowerCase() : null) : undefined;

    if (cleanUsername) {
      const clash = await User.findOne({ username: cleanUsername, _id: { $ne: user.id } });
      if (clash) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Username is already in use by another account.' } });
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.updateOne(
      { _id: user.id },
      {
        $set: {
          passwordHash,
          ...(cleanUsername !== undefined && { username: cleanUsername }),
        },
      }
    );

    await AuditLog.create({
      userId: req.user?.userId,
      action: 'ADMIN_RESET_PASSWORD',
      entity: 'User',
      entityId: user.id,
      details: `Admin reset password for user ${user.email}${cleanUsername ? ` and updated username to @${cleanUsername}` : ''}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(200).json({ success: true, message: 'Password and username updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.toggleStaffPermission = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only owner or Super Admin can grant staff creation permissions' } });
    }

    const { id } = req.params;
    const { canManageStaff } = req.body;

    const user = await User.findOne({ $or: [{ _id: id }, { id }] });
    if (!user) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'User not found' } });
    }

    if (req.user?.role !== 'SUPER_ADMIN' && user.companyId !== req.user?.companyId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
    }

    const updated = await User.findOneAndUpdate(
      { _id: user.id },
      { $set: { canManageStaff: Boolean(canManageStaff) } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: `Staff creation permission ${canManageStaff ? 'granted' : 'revoked'} successfully`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
