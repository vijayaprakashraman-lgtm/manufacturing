const { Router } = require('express');
const {
  getProductionPlans,
  getProductionPlanById,
  createProductionPlan,
  approveTaskRequest,
  approveProductionPlan,
  convertPlanToOrder,
  getCapacityCheck,
  getMaterialRequirements,
  getProductionTeams,
  createProductionTeam,
  createShortageRequest,
  getProductionOverview
} = require('../../controllers/production.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/overview', getProductionOverview);
router.get('/plans', getProductionPlans);
router.get('/plans/capacity-check', getCapacityCheck);
router.get('/plans/:id', getProductionPlanById);
router.post('/plans', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'PRODUCTION_WORKER']), createProductionPlan);
router.post('/plans/:id/approve-task', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), approveTaskRequest);
router.post('/plans/:id/approve', requireRoles(['OWNER_ADMIN']), approveProductionPlan);
router.post('/plans/:id/convert-order', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), convertPlanToOrder);
router.post('/plans/shortage-requests', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'PRODUCTION_WORKER']), createShortageRequest);
router.get('/orders/:orderId/material-requirements', getMaterialRequirements);
router.get('/teams', getProductionTeams);
router.post('/teams', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createProductionTeam);

module.exports = router;
