const { Router } = require('express');
const {
  getInventoryBalances,
  getInventorySummary,
  getInventoryLedger,
  getStockTransfers,
  createStockTransfer,
  approveStockTransfer,
  dispatchStockTransfer,
  receiveStockTransfer,
  adjustInventoryBalance
} = require('../../controllers/inventory.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles, requireInventoryAccess } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getInventoryBalances);
router.patch('/balances/:id', requireInventoryAccess, adjustInventoryBalance);
router.get('/summary', getInventorySummary);
router.get('/ledger', getInventoryLedger);
router.get('/transfers', getStockTransfers);
router.post('/transfers', requireInventoryAccess, createStockTransfer);
router.post('/transfers/:id/approve', requireRoles(['OWNER_ADMIN', 'INVENTORY_MANAGER']), approveStockTransfer);
router.post('/transfers/:id/dispatch', requireInventoryAccess, dispatchStockTransfer);
router.post('/transfers/:id/receive', requireInventoryAccess, receiveStockTransfer);

module.exports = router;
