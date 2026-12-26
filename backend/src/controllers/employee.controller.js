const { Request, Response, NextFunction } = require('express');
const bcrypt = require('bcryptjs');
const { Employee, Company, User, AuditLog, EmployeeCategory, EmploymentStatus } = require('../models');

exports.getEmployees = async (req, res, next) => {
  try {
    const { category, locationId, status, search, page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page , 10);
    const limitNum = parseInt(limit , 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    if (category) {
      query.category = category ;
    }

    if (status) {
      query.status = status ;
    }

    if (locationId) {
      query.locationId = locationId ;
    } else if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search , $options: 'i' } },
        { employeeId: { $regex: search , $options: 'i' } },
        { phoneNumber: { $regex: search , $options: 'i' } },
        { email: { $regex: search , $options: 'i' } },
      ];
    }

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate('locationId', 'name code')
        .populate('companyId', 'name')
        .populate('userId', 'email username role isActive')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      Employee.countDocuments(query),
    ]);

    const formattedEmployees = employees.map((emp) => ({
      ...emp,
      id: emp.id || emp._id,
      // The UI consumes `user`; the schema field is `userId`.
      user: emp.userId || null,
    }));

    return res.status(200).json({
      success: true,
      data: {
        employees: formattedEmployees,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum, totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findOne({ $or: [{ _id: id }, { id: id }, { employeeId: id }] })
      .populate('locationId')
      .populate('companyId')
      .populate('userId', 'email username role isActive')
      .lean();

    if (!employee) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Employee not found' } });
    }

    const empLocationId = employee.locationId?._id || employee.locationId?.id || employee.locationId;
    if (req.user?.role === 'BRANCH_MANAGER' && String(req.user.locationId) !== String(empLocationId)) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Access denied to this employee.' } });
    }

    return res.status(200).json({
      success: true,
      data: { ...employee, id: employee.id || employee._id, user: employee.userId || null },
    });
  } catch (error) {
    next(error);
  }
};

exports.createEmployee = async (req, res, next) => {
  try {
    const {
      fullName,
      phoneNumber,
      email,
      address,
      dateOfBirth,
      dateOfJoining,
      category,
      designation,
      locationId,
      emergencyContactName,
      emergencyContactPhone,
      notes,
    } = req.body;

    if (!fullName || !category || !locationId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Full name, category, and location are required' } });
    }

    const { validateMobileNumber, validateEmailAddress, validatePersonName } = require('../middleware/validation.middleware');

    const nameVal = validatePersonName(fullName, 'Employee Name');
    if (!nameVal.isValid) {
      return res.status(400).json({ success: false, error: { code: 400, message: nameVal.message } });
    }

    if (phoneNumber) {
      const phoneVal = validateMobileNumber(phoneNumber);
      if (!phoneVal.isValid) {
        return res.status(400).json({ success: false, error: { code: 400, message: phoneVal.message } });
      }
    }

    if (email) {
      const emailVal = validateEmailAddress(email);
      if (!emailVal.isValid) {
        return res.status(400).json({ success: false, error: { code: 400, message: emailVal.message } });
      }
    }

    if (req.user?.role === 'BRANCH_MANAGER') {
      if (!req.user.canManageStaff) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Staff creation permission not granted by Owner.' } });
      }
      if (req.user.locationId !== locationId) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Cannot create employee for another branch.' } });
      }
    }

    const { userId, username, password, userRole, monthlyTarget } = req.body;

    const wantsLogin = Boolean(username || password);
    if (wantsLogin && (!username || !password)) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Both username and password are required to create a login account.' } });
    }
    if (wantsLogin && category === 'OTHER_STAFF') {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Login credentials are not available for the Other Staff category.' } });
    }
    if (wantsLogin && String(password).length < 8) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Password must be at least 8 characters long.' } });
    }

    // Scope new records to the caller's business instead of an arbitrary company.
    const companyId = req.user?.companyId || (await Company.findOne())?.id || null;

    const cleanUsername = username ? String(username).trim().toLowerCase() : null;
    const cleanEmail = email ? String(email).trim().toLowerCase() : null;

    let linkedUserId = userId || null;
    let createdUserId = null;

    try {
      if (!linkedUserId && cleanUsername && password) {
        const existingUser = await User.findOne({
          $or: [
            { username: cleanUsername },
            ...(cleanEmail ? [{ email: cleanEmail }] : []),
          ],
        });

        if (existingUser) {
          return res.status(400).json({ success: false, error: { code: 400, message: 'Username or Email already exists for a user account' } });
        }

        let role = userRole;
        if (!role) {
          if (category && category !== 'OTHER_STAFF') {
            role = category;
          } else {
            role = 'PRODUCTION_WORKER';
          }
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const newUser = await User.create({
          username: cleanUsername,
          email: cleanEmail || `${cleanUsername}@system.local`,
          passwordHash,
          fullName,
          role,
          companyId,
          locationId,
          canManageStaff: false,
          isActive: true,
        });

        linkedUserId = newUser.id || newUser._id;
        createdUserId = linkedUserId;
      }

      // Derive the next EMP-<year>-NNN from the highest existing sequence;
      // a count-based id collides as soon as an employee is deleted.
      const yearPrefix = `EMP-${new Date().getFullYear()}-`;
      const yearEmployees = await Employee.find({ employeeId: { $regex: `^${yearPrefix}` } })
        .select('employeeId')
        .lean();
      const lastSequence = yearEmployees.reduce((max, emp) => {
        const sequence = parseInt(String(emp.employeeId).slice(yearPrefix.length), 10);
        return Number.isFinite(sequence) && sequence > max ? sequence : max;
      }, 0);
      const employeeId = `${yearPrefix}${String(lastSequence + 1).padStart(3, '0')}`;

      const employeeData = {
        employeeId,
        fullName,
        phoneNumber,
        email,
        address,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : new Date(),
        category,
        designation,
        locationId,
        companyId,
        emergencyContactName,
        emergencyContactPhone,
        notes,
        monthlyTarget: monthlyTarget ? Number(monthlyTarget) : 0,
      };

      if (linkedUserId) {
        employeeData.userId = linkedUserId;
      }

      const employee = await Employee.create(employeeData);

      await AuditLog.create({
        userId: req.user?.userId,
        action: 'CREATE_EMPLOYEE',
        entity: 'Employee',
        entityId: employee.id,
        details: `Created employee ${employee.fullName} (${employee.employeeId})${linkedUserId ? ' with linked user account' : ''}`,
        ipAddress: req.ip || req.socket?.remoteAddress,
      });

      return res.status(201).json({
        success: true,
        message: 'Employee created successfully',
        data: employee,
      });
    } catch (error) {
      // Don't leave an orphaned login account behind if the employee could not be created.
      if (createdUserId) {
        await User.deleteOne({ _id: createdUserId }).catch(() => {});
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

exports.getEmployeeHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { AuditLog } = require('../models');

    const logs = await AuditLog.find({
      entity: 'Employee',
      entityId: id,
    })
      .populate('userId', 'fullName email role')
      .sort({ createdAt: -1 })
      .lean();

    const formattedLogs = logs.map((log) => ({
      ...log,
      id: log.id || log._id,
      editedBy: log.userId?.fullName || 'Business Owner',
      userRole: log.userId?.role || 'OWNER_ADMIN',
    }));

    return res.status(200).json({
      success: true,
      data: { history: formattedLogs },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Only OWNER_ADMIN or SUPER_ADMIN can edit employee profiles
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'Forbidden. Only the Business Owner can edit employee profiles.' },
      });
    }

    const {
      fullName,
      phoneNumber,
      email,
      address,
      dateOfBirth,
      dateOfJoining,
      category,
      status,
      designation,
      locationId,
      emergencyContactName,
      emergencyContactPhone,
      notes,
      editReason,
      reason,
    } = req.body;

    const reasonText = (editReason || reason || '').trim();
    if (!reasonText) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Reason for edit is required.' },
      });
    }

    const employee = await Employee.findOne({ $or: [{ _id: id }, { id }] });
    if (!employee) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Employee not found' } });
    }

    // Resolve the linked login account before writing
    let linkedUser = null;
    if (employee.userId) {
      linkedUser = await User.findOne({ $or: [{ _id: employee.userId }, { id: employee.userId }] });
    }
    if (!linkedUser && employee.email) {
      linkedUser = await User.findOne({ email: String(employee.email).toLowerCase() });
    }

    const nextEmail = email !== undefined ? String(email).trim().toLowerCase() : null;
    if (linkedUser && nextEmail) {
      const emailClash = await User.findOne({ email: nextEmail, _id: { $ne: linkedUser._id } });
      if (emailClash) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Email is already used by another login account.' } });
      }
    }

    // Build changes summary for audit trail
    const changes = [];
    if (fullName && fullName !== employee.fullName) changes.push(`Name: '${employee.fullName}' → '${fullName}'`);
    if (email !== undefined && email !== employee.email) changes.push(`Email: '${employee.email || 'None'}' → '${email || 'None'}'`);
    if (category && category !== employee.category) changes.push(`Category: '${employee.category}' → '${category}'`);
    if (designation !== undefined && designation !== employee.designation) changes.push(`Designation: '${employee.designation || 'None'}' → '${designation || 'None'}'`);
    if (phoneNumber !== undefined && phoneNumber !== employee.phoneNumber) changes.push(`Phone: '${employee.phoneNumber || 'None'}' → '${phoneNumber || 'None'}'`);

    const changeDetails = changes.length > 0 ? changes.join(', ') : 'Updated employee profile details';

    const updated = await Employee.findOneAndUpdate(
      { _id: employee.id },
      {
        $set: {
          ...(fullName && { fullName }),
          ...(phoneNumber !== undefined && { phoneNumber }),
          ...(email !== undefined && { email }),
          ...(address !== undefined && { address }),
          ...(dateOfBirth !== undefined && { dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null }),
          ...(dateOfJoining && { dateOfJoining: new Date(dateOfJoining) }),
          ...(category && { category }),
          ...(status && { status }),
          ...(designation !== undefined && { designation }),
          ...(locationId && { locationId }),
          ...(emergencyContactName !== undefined && { emergencyContactName }),
          ...(emergencyContactPhone !== undefined && { emergencyContactPhone }),
          ...(notes !== undefined && { notes }),
        },
      },
      { new: true }
    );

    if (updated) {
      if (linkedUser) {
        const categoryChanged = Boolean(category) && category !== employee.category;
        const mappedRole = category && category !== 'OTHER_STAFF' ? category : undefined;
        const nextLocationId = updated.locationId || employee.locationId;

        const userUpdate = {
          ...(fullName && { fullName }),
          ...(nextEmail && { email: nextEmail }),
          ...(nextLocationId && { locationId: nextLocationId }),
          ...(categoryChanged && mappedRole && { role: mappedRole, isActive: true }),
          ...(categoryChanged && category === 'OTHER_STAFF' && { isActive: false }),
        };

        if (Object.keys(userUpdate).length > 0) {
          await User.updateOne({ _id: linkedUser._id }, { $set: userUpdate });
        }

        if (!updated.userId) {
          await Employee.updateOne({ _id: updated.id || updated._id }, { $set: { userId: linkedUser._id } });
        }
      }

      await AuditLog.create({
        userId: req.user?.userId,
        action: 'UPDATE_EMPLOYEE',
        entity: 'Employee',
        entityId: updated.id || updated._id,
        details: changeDetails,
        reason: reasonText,
        ipAddress: req.ip || req.socket?.remoteAddress,
      });
    }

    const reFetched = await Employee.findOne({ _id: updated.id || updated._id })
      .populate('locationId', 'name code')
      .populate('companyId', 'name')
      .populate('userId', 'email username role isActive')
      .lean();

    const formattedData = reFetched ? { ...reFetched, id: reFetched.id || reFetched._id } : updated;

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: formattedData,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateEmployeeStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Status is required' } });
    }

    const employee = await Employee.findOne({ $or: [{ _id: id }, { id }] });
    if (!employee) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Employee not found' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== employee.locationId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden' } });
    }

    const updated = await Employee.findOneAndUpdate(
      { _id: employee.id },
      { $set: { status: status  } },
      { new: true }
    );

    if (updated) {
      // Keep the linked login account in step with the employment status.
      const rawUserId = updated.userId || employee.userId;
      const targetUserId = rawUserId
        ? (typeof rawUserId === 'string' ? rawUserId : rawUserId._id || rawUserId.id)
        : null;

      if (targetUserId) {
        await User.updateOne(
          { _id: targetUserId },
          { $set: { isActive: status === 'ACTIVE' || status === 'ON_LEAVE' } }
        ).catch(() => {});
      }

      await AuditLog.create({
        userId: req.user?.userId,
        action: 'UPDATE_EMPLOYEE_STATUS',
        entity: 'Employee',
        entityId: updated.id,
        details: `Updated employee ${updated.fullName} status to ${updated.status}`,
        ipAddress: req.ip || req.socket?.remoteAddress,
      });
    }

    return res.status(200).json({ success: true, message: 'Employee status updated', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.getEmployeeSummary = async (req, res, next) => {
  try {
    const query = {};
    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query.locationId = req.user.locationId;
    }

    const [
      total,
      active,
      inactive,
      productionWorkers,
      marketingEmployees,
      branchManagers,
      otherStaff,
    ] = await Promise.all([
      Employee.countDocuments(query),
      Employee.countDocuments({ ...query, status: 'ACTIVE' }),
      Employee.countDocuments({ ...query, status: 'INACTIVE' }),
      Employee.countDocuments({ ...query, category: 'PRODUCTION_WORKER' }),
      Employee.countDocuments({ ...query, category: 'MARKETING_EMPLOYEE' }),
      Employee.countDocuments({ ...query, category: 'BRANCH_MANAGER' }),
      Employee.countDocuments({ ...query, category: 'OTHER_STAFF' }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        active,
        inactive,
        categories: {
          productionWorkers,
          marketingEmployees,
          branchManagers,
          otherStaff,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.linkUserAccount = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'UserId is required' } });
    }

    const employee = await Employee.findOne({ $or: [{ _id: id }, { id }] });
    if (!employee) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Employee not found' } });
    }

    const user = await User.findOne({ $or: [{ _id: userId }, { id: userId }] });
    if (!user) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'User account not found' } });
    }

    let mappedRole = null;
    if (employee.category && employee.category !== 'OTHER_STAFF') {
      mappedRole = employee.category;
    }

    await User.updateOne(
      { _id: user.id },
      {
        $set: {
          ...(!user.companyId && (employee.companyId || req.user?.companyId) ? { companyId: employee.companyId || req.user?.companyId } : {}),
          ...(mappedRole ? { role: mappedRole } : {}),
        },
      }
    );

    const updated = await Employee.findOneAndUpdate(
      { _id: employee.id },
      { $set: { userId } },
      { new: true }
    );

    if (updated) {
      await AuditLog.create({
        userId: req.user?.userId,
        action: 'LINK_EMPLOYEE_USER',
        entity: 'Employee',
        entityId: updated.id,
        details: `Linked employee ${updated.fullName} to user account ${user.email}`,
        ipAddress: req.ip || req.socket?.remoteAddress,
      });
    }

    return res.status(200).json({ success: true, message: 'User account linked successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.updateEmployeeTarget = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { monthlyTarget, targetMonth } = req.body;

    if (monthlyTarget === undefined) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'monthlyTarget is required' } });
    }

    const employee = await Employee.findOne({ $or: [{ _id: id }, { id }] });
    if (!employee) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Employee not found' } });
    }

    if (req.user?.role === 'BRANCH_MANAGER' && String(req.user.locationId) !== String(employee.locationId)) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Cannot update target for employee in another location.' } });
    }

    const updated = await Employee.findOneAndUpdate(
      { _id: employee.id },
      {
        $set: {
          monthlyTarget: Number(monthlyTarget),
          ...(targetMonth && { targetMonth }),
        },
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Monthly target updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

