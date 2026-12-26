const { Router } = require('express');
const { getPackagingConfigs, createPackagingConfig, getPackingOrders, createPackingOrder, getDispatchPreparations, createDispatchPreparation } = require('../../controllers/packaging.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/configurations', getPackagingConfigs);
router.post('/configurations', requireRoles(['OWNER_ADMIN']), createPackagingConfig);
router.get('/packing-orders', getPackingOrders);
router.post('/packing-orders', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createPackingOrder);
router.get('/dispatch-preparations', getDispatchPreparations);
router.post('/dispatch-preparations', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createDispatchPreparation);

module.exports = router;
