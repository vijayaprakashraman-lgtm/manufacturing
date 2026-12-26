const { Location, Company, AuditLog, Employee } = require('../models');

exports.getLocations = async (req, res, next) => {
  try {
    const { type, status, search, page = '1', limit = '100', companyId } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const query = {};

    // Tenant Isolation: Non-SuperAdmin restricted to their companyId
    if (req.user?.role !== 'SUPER_ADMIN') {
      if (req.user?.companyId) {
        query.companyId = req.user.companyId;
      }
    } else if (companyId) {
      query.companyId = companyId;
    }

    if (type) {
      query.type = type;
    }

    if (status !== undefined) {
      query.isActive = status === 'true' || status === 'active';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ];
    }

    if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId) {
      query._id = req.user.locationId;
    }

    const [locations, total] = await Promise.all([
      Location.find(query)
        .populate('managerId', 'fullName email')
        .populate('companyId', 'name code status')
        .skip(skip)
        .limit(limitNum)
        .sort({ createdAt: -1 })
        .lean(),
      Location.countDocuments(query),
    ]);

    const locationIds = locations.map((loc) => loc.id || loc._id);
    const employeeCounts = await Employee.aggregate([
      { $match: { locationId: { $in: locationIds } } },
      { $group: { _id: '$locationId', count: { $sum: 1 } } },
    ]);
    const employeeCountByLocation = employeeCounts.reduce((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});

    const formattedLocations = locations.map((loc) => ({
      ...loc,
      id: loc.id || loc._id,
      employeeCount: employeeCountByLocation[loc.id || loc._id] || 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        locations: formattedLocations,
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

exports.getLocationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const location = await Location.findOne({ $or: [{ _id: id }, { id }] })
      .populate('managerId', 'fullName email role')
      .populate('companyId', 'name code status')
      .lean();

    if (!location) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Location not found' } });
    }

    // Tenant Isolation
    if (req.user?.role !== 'SUPER_ADMIN') {
      if (req.user?.companyId && location.companyId?._id !== req.user.companyId && location.companyId !== req.user.companyId) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
      }
      if (req.user?.role === 'BRANCH_MANAGER' && req.user.locationId !== location.id && req.user.locationId !== location._id) {
        return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Access denied to this location.' } });
      }
    }

    return res.status(200).json({ success: true, data: location });
  } catch (error) {
    next(error);
  }
};

exports.createLocation = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only Business Owner or Super Admin can create locations/branches.' } });
    }

    const { name, code, type, address, city, state, postalCode, country, contactNumber, email, managerId, companyId } = req.body;

    if (!name || !code || !type) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Name, code, and type are required.' } });
    }

    // Determine target company ID
    let targetCompanyId = req.user?.companyId;
    if (req.user?.role === 'SUPER_ADMIN') {
      targetCompanyId = companyId || req.user?.companyId;
    }

    if (!targetCompanyId) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Company ID is required to create a branch.' } });
    }

    const company = await Company.findById(targetCompanyId);
    if (!company) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Target business account not found.' } });
    }

    if (company.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: `Cannot create branch. Business account is currently ${company.status.toLowerCase()}.` },
      });
    }

    // Enforce Branch Creation Limit for BRANCH type
    if (type === 'BRANCH') {
      const currentCount = await Location.countDocuments({ companyId: company.id, type: 'BRANCH' });
      if (currentCount >= company.branchLimit) {
        return res.status(400).json({
          success: false,
          error: {
            code: 400,
            message: `Branch creation limit reached. Assigned branch limit: ${company.branchLimit}, Current active branches: ${currentCount}. Please contact Super Admin to increase branch limit.`,
          },
        });
      }
    }

    const existingCode = await Location.findOne({ code, companyId: company.id });
    if (existingCode) {
      return res.status(400).json({ success: false, error: { code: 400, message: 'Location code must be unique within the business.' } });
    }

    if (type === 'CENTRAL_FACTORY') {
      const existingFactory = await Location.findOne({ companyId: company.id, type: 'CENTRAL_FACTORY' });
      if (existingFactory) {
        return res.status(400).json({ success: false, error: { code: 400, message: 'Only one central factory is allowed per business.' } });
      }
    }

    const location = await Location.create({
      name,
      code,
      type,
      address,
      city,
      state,
      postalCode,
      country,
      contactNumber,
      email,
      managerId: managerId || null,
      companyId: company.id,
    });

    // Update company currentBranchCount accurately
    const updatedBranchCount = await Location.countDocuments({ companyId: company.id, type: 'BRANCH' });
    await Company.updateOne({ _id: company.id }, { $set: { currentBranchCount: updatedBranchCount } });

    await AuditLog.create({
      userId: req.user.userId,
      action: 'CREATE_LOCATION',
      entity: 'Location',
      entityId: location.id,
      details: `Created location ${location.name} (${location.type}) for company ${company.name}`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(201).json({
      success: true,
      message: 'Location created successfully',
      data: location,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateLocation = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only Owner or Super Admin can update locations.' } });
    }

    const { id } = req.params;
    const { name, code, address, city, state, postalCode, country, contactNumber, email, managerId, isActive } = req.body;

    const location = await Location.findOne({ $or: [{ _id: id }, { id }] });
    if (!location) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Location not found' } });
    }

    if (req.user?.role !== 'SUPER_ADMIN' && location.companyId !== req.user?.companyId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
    }

    const updated = await Location.findOneAndUpdate(
      { _id: location.id },
      {
        $set: {
          ...(name && { name }),
          ...(code && { code }),
          ...(address !== undefined && { address }),
          ...(city !== undefined && { city }),
          ...(state !== undefined && { state }),
          ...(postalCode !== undefined && { postalCode }),
          ...(country !== undefined && { country }),
          ...(contactNumber !== undefined && { contactNumber }),
          ...(email !== undefined && { email }),
          ...(managerId !== undefined && { managerId }),
          ...(isActive !== undefined && { isActive }),
        },
      },
      { new: true }
    );

    if (updated) {
      await AuditLog.create({
        userId: req.user.userId,
        action: 'UPDATE_LOCATION',
        entity: 'Location',
        entityId: updated.id,
        details: `Updated location ${updated.name}`,
        ipAddress: req.ip || req.socket?.remoteAddress,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Location updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

exports.toggleLocationStatus = async (req, res, next) => {
  try {
    if (req.user?.role !== 'OWNER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only Owner or Super Admin can change location status.' } });
    }

    const { id } = req.params;
    const { isActive } = req.body;

    const location = await Location.findOne({ $or: [{ _id: id }, { id }] });
    if (!location) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Location not found' } });
    }

    if (req.user?.role !== 'SUPER_ADMIN' && location.companyId !== req.user?.companyId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
    }

    const updated = await Location.findOneAndUpdate(
      { _id: location.id },
      { $set: { isActive: isActive !== undefined ? isActive : !location.isActive } },
      { new: true }
    );

    if (updated) {
      await AuditLog.create({
        userId: req.user.userId,
        action: 'TOGGLE_LOCATION_STATUS',
        entity: 'Location',
        entityId: updated.id,
        details: `Set location ${updated.name} active status to ${updated.isActive}`,
        ipAddress: req.ip || req.socket?.remoteAddress,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Location status updated successfully`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteLocation = async (req, res, next) => {
  try {
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.role !== 'OWNER_ADMIN') {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Only Owner or Super Admin can delete a location.' } });
    }

    const { id } = req.params;
    const location = await Location.findOne({ $or: [{ _id: id }, { id }] });
    if (!location) {
      return res.status(404).json({ success: false, error: { code: 404, message: 'Location not found' } });
    }

    if (req.user?.role !== 'SUPER_ADMIN' && location.companyId !== req.user?.companyId) {
      return res.status(403).json({ success: false, error: { code: 403, message: 'Forbidden. Resource belongs to another business.' } });
    }

    const companyId = location.companyId;
    await Location.deleteOne({ _id: location.id });

    // Recalculate branch count
    const remainingCount = await Location.countDocuments({ companyId, type: 'BRANCH' });
    await Company.updateOne({ _id: companyId }, { $set: { currentBranchCount: remainingCount } });

    await AuditLog.create({
      userId: req.user.userId,
      action: 'DELETE_LOCATION',
      entity: 'Location',
      entityId: location.id,
      details: `Deleted location ${location.name} (${location.code})`,
      ipAddress: req.ip || req.socket?.remoteAddress,
    });

    return res.status(200).json({
      success: true,
      message: 'Location deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getCentralFactory = async (req, res, next) => {
  try {
    const query = { type: 'CENTRAL_FACTORY' };
    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.companyId) {
      query.companyId = req.user.companyId;
    }

    const factory = await Location.findOne(query).populate('managerId', 'fullName email').lean();

    return res.status(200).json({ success: true, data: factory || null });
  } catch (error) {
    next(error);
  }
};
