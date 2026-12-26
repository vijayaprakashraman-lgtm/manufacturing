const { Router } = require('express');
const {
  getSuperAdminStats,
  getBusinesses,
  getBusinessById,
  createBusiness,
  updateBusiness,
  updateBusinessStatus,
  updateBranchLimit,
  getAuditLogs,
  getRoles,
  createRole,
  updateRole,
  deleteRole,
} = require('../../controllers/superadmin.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireSuperAdmin } = require('../../middleware/rbac.middleware');

const router = Router();

// Apply Super Admin authentication & authorization to all routes
router.use(authenticateToken, requireSuperAdmin);

router.get('/stats', getSuperAdminStats);
router.get('/businesses', getBusinesses);
router.post('/businesses', createBusiness);
router.get('/businesses/:id', getBusinessById);
router.put('/businesses/:id', updateBusiness);
router.patch('/businesses/:id/status', updateBusinessStatus);
router.patch('/businesses/:id/branch-limit', updateBranchLimit);
router.get('/audit-logs', getAuditLogs);

// Role Management & Login/Account Limits
router.get('/roles', getRoles);
router.post('/roles', createRole);
router.put('/roles/:id', updateRole);
router.delete('/roles/:id', deleteRole);

module.exports = router;
