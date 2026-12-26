const { Company } = require('../models');

exports.requireRoles = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Unauthorized. Please login.' },
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'Forbidden. Insufficient role permissions.' },
      });
    }

    next();
  };
};

exports.requireSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: { code: 401, message: 'Unauthorized. Authentication required.' },
    });
  }

  if (req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      success: false,
      error: { code: 403, message: 'Forbidden. Super Admin access required.' },
    });
  }

  next();
};

exports.enforceBusinessStatus = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: { code: 401, message: 'Unauthorized.' },
    });
  }

  // Super Admin is never restricted by business status
  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }

  if (req.user.companyId) {
    try {
      const company = await Company.findById(req.user.companyId);
      if (!company || company.status !== 'ACTIVE') {
        const statusStr = company ? company.status.toLowerCase() : 'inactive';
        return res.status(403).json({
          success: false,
          error: { code: 403, message: `Business account is currently ${statusStr}. Access is blocked.` },
        });
      }
    } catch (err) {
      return next(err);
    }
  }

  next();
};

exports.requireLocationAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: { code: 401, message: 'Unauthorized.' },
    });
  }

  // Super Admin & Owner Admin have access to all locations
  if (req.user.role === 'SUPER_ADMIN' || req.user.role === 'OWNER_ADMIN') {
    return next();
  }

  const targetLocationId = req.params.locationId || req.body.locationId || req.query.locationId;

  if (targetLocationId && req.user.locationId !== targetLocationId) {
    return res.status(403).json({
      success: false,
      error: { code: 403, message: 'Forbidden. Branch managers can only access their assigned location.' },
    });
  }

  next();
};

exports.requireInventoryAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 401, message: 'Unauthorized. Please login.' },
      });
    }

    const role = req.user.role;

    // Super Admin and Owner Admin always have full inventory access
    if (role === 'SUPER_ADMIN' || role === 'OWNER_ADMIN') {
      return next();
    }

    const { RoleConfig } = require('../models');
    const companyId = req.user.companyId || null;

    // Check if INVENTORY_MANAGER role is ACTIVATED for this business
    let invRoleConfig = await RoleConfig.findOne({ companyId, roleKey: 'INVENTORY_MANAGER' });
    if (!invRoleConfig) {
      invRoleConfig = await RoleConfig.findOne({ companyId: null, roleKey: 'INVENTORY_MANAGER' });
    }

    const isInventoryRoleActive = invRoleConfig ? invRoleConfig.isActive !== false : false;

    if (isInventoryRoleActive) {
      // When INVENTORY_MANAGER role is ACTIVE:
      // Inventory operations are handled by OWNER_ADMIN and INVENTORY_MANAGER!
      if (role === 'INVENTORY_MANAGER') {
        return next();
      }
      return res.status(403).json({
        success: false,
        error: {
          code: 403,
          message: 'Forbidden. Inventory Manager role is active for this business. Inventory operations are restricted to Inventory Manager & Owner.',
        },
      });
    } else {
      // When INVENTORY_MANAGER role is DEACTIVATED:
      // Automatically fall back to the default working flow (BRANCH_MANAGER & OWNER_ADMIN)
      if (role === 'BRANCH_MANAGER' || role === 'INVENTORY_MANAGER') {
        return next();
      }
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'Forbidden. Insufficient role permissions for inventory.' },
      });
    }
  } catch (error) {
    next(error);
  }
};
