const { Router } = require('express');
const { getOwnerDashboard, getManufacturingReport, getInventoryReport, getSalesReport } = require('../../controllers/reports.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/dashboard', getOwnerDashboard);
router.get('/manufacturing', getManufacturingReport);
router.get('/inventory', getInventoryReport);
router.get('/sales', getSalesReport);

module.exports = router;
