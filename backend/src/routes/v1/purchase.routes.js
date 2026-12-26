const { Router } = require('express');
const { getPurchases, getPurchaseById, createPurchase, createGoodsReceipt } = require('../../controllers/purchase.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles, requireInventoryAccess } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getPurchases);
router.get('/:id', getPurchaseById);
router.post('/', requireRoles(['OWNER_ADMIN', 'INVENTORY_MANAGER']), createPurchase);
router.post('/goods-receipts', requireInventoryAccess, createGoodsReceipt);

module.exports = router;
