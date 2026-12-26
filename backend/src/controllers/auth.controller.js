const { Request, Response, NextFunction } = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { User, RefreshSession, AuditLog, Employee } = require('../models');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');

exports.login = async (req, res, next) => {
  try {
    const { identifier, email, username, password } = req.body;
    const rawKey = identifier || email || username || '';
    const cleanKey = String(rawKey).trim();
    const cleanPassword = String(password || '').trim();

    if (!cleanKey || !cleanPassword) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Email/Username and password are required.' },
      });
    }

    const genericAuthError = {
      success: false,
      error: { code: 401, message: 'Invalid credentials or inactive account.' },
    };

    const escapedKey = cleanKey.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const user = await User.findOne({
      $or: [
        { email: new RegExp(`^${escapedKey}$`, 'i') },
        { username: new RegExp(`^${escapedKey}$`, 'i') },
      ],
    }).populate('location');

    if (!user || !user.isActive) {
      return res.status(401).json(genericAuthError);
    }

    // Check company status for non-superadmin users
    if (user.role !== 'SUPER_ADMIN' && user.companyId) {
      const { Company } = require('../models');
      const company = await Company.findById(user.companyId);
      if (company && company.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          error: { code: 403, message: `Your business account (${company.name}) is currently ${company.status.toLowerCase()}. Access blocked.` },
        });
      }
    }

    const isPasswordValid = await bcrypt.compare(cleanPassword, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json(genericAuthError);
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId || null,
      locationId: user.locationId || null,
      canManageStaff: Boolean(user.canManageStaff),
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Check Role Max Login Limit (Active Sessions Limit per User/Role per business)
    const { RoleConfig } = require('../models');
    let roleConfig = await RoleConfig.findOne({ companyId: user.companyId || null, roleKey: user.role });
    if (!roleConfig) {
      roleConfig = await RoleConfig.findOne({ companyId: null, roleKey: user.role });
    }
    if (roleConfig && roleConfig.maxLoginLimit > 0) {
      const activeSessionsCount = await RefreshSession.countDocuments({
        userId: user.id || user._id,
        expiresAt: { $gt: new Date() },
      });

      if (activeSessionsCount >= roleConfig.maxLoginLimit) {
        // Automatically revoke the oldest session to allow login while strictly respecting session limit
        const oldestSessions = await RefreshSession.find({
          userId: user.id || user._id,
          expiresAt: { $gt: new Date() },
        })
          .sort({ createdAt: 1 })
          .limit(activeSessionsCount - roleConfig.maxLoginLimit + 1);

        const oldestIds = oldestSessions.map((s) => s._id);
        await RefreshSession.deleteMany({ _id: { $in: oldestIds } });
      }
    }

    await RefreshSession.create({
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt,
      ipAddress: req.ip || req.socket?.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    await AuditLog.create({
      userId: user.id,
      action: 'USER_LOGIN',
      entity: 'User',
      entityId: user.id,
      details: `User logged in successfully with role ${user.role}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          fullName: user.fullName,
          role: user.role,
          companyId: user.companyId || null,
          locationId: user.locationId,
          canManageStaff: Boolean(user.canManageStaff),
          location: user.location,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
      const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await RefreshSession.deleteMany({ tokenHash: refreshTokenHash }).catch(() => {});
    }

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { code: 401, message: 'Unauthorized' } });
    }

    const userId = req.user.userId;
    const user = await User.findOne({ $or: [{ _id: userId }, { id: userId }] }).populate('location');

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: { code: 401, message: 'User not found or inactive' } });
    }

    const employee = await Employee.findOne({
      $or: [{ userId: user._id || user.id }, { email: user.email }]
    }).lean();

    return res.status(200).json({
      success: true,
      data: {
        id: user.id || user._id,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        companyId: user.companyId || null,
        locationId: user.locationId,
        canManageStaff: Boolean(user.canManageStaff),
        location: user.location,
        employee: employee ? { ...employee, id: employee.id || employee._id } : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { code: 401, message: 'Unauthorized' } });
    }

    if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'OWNER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'Access denied. Only Business Owners and Super Admin can change usernames and passwords.' },
      });
    }

    const { currentPassword, newPassword, username, fullName, email } = req.body;

    const user = await User.findOne({ $or: [{ _id: req.user.userId }, { id: req.user.userId }] });
    if (!user) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'User not found' } });
    }

    const updateFields = {};
    if (fullName) updateFields.fullName = fullName;
    if (email) updateFields.email = email.toLowerCase();
    if (username !== undefined) updateFields.username = username ? username.toLowerCase() : null;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Current (old) password is required to set a new password.' } });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Incorrect current (old) password.' } });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'New password must be at least 8 characters long.' } });
      }
      updateFields.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updateFields).length > 0) {
      await User.updateOne({ _id: user.id }, { $set: updateFields });
    }

    // Sync associated employee profile if present
    const { Employee } = require('../models');
    if (fullName || email) {
      await Employee.updateOne(
        { userId: user.id },
        {
          $set: {
            ...(fullName && { fullName }),
            ...(email && { email: email.toLowerCase() }),
          },
        }
      );
    }

    await AuditLog.create({
      userId: user.id,
      action: 'CHANGE_PASSWORD_PROFILE',
      entity: 'User',
      entityId: user.id,
      details: 'User updated username/profile and password successfully',
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    const updatedUser = await User.findById(user.id).select('-passwordHash');

    return res.status(200).json({
      success: true,
      message: 'Account profile and password updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ success: false, error: { code: 401, message: 'Refresh token required' } });
    }

    const payload = require('../utils/jwt').verifyRefreshToken(refreshToken);
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const session = await RefreshSession.findOne({ tokenHash: refreshTokenHash });
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ success: false, error: { code: 401, message: 'Invalid or expired refresh token session' } });
    }

    const user = await User.findOne({ $or: [{ _id: payload.userId }, { id: payload.userId }] }).populate('location');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: { code: 401, message: 'User not found or inactive' } });
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      locationId: user.locationId || null,
      canManageStaff: Boolean(user.canManageStaff),
    };

    const accessToken = signAccessToken(tokenPayload);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: 'Access token refreshed successfully',
      data: { accessToken },
    });
  } catch (error) {
    return res.status(401).json({ success: false, error: { code: 401, message: 'Invalid or expired refresh token' } });
  }
};
