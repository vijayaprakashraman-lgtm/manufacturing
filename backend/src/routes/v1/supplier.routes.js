const { Router } = require('express');
const { getSuppliers, getSupplierById, createSupplier, getSupplierCategories, createSupplierCategory } = require('../../controllers/supplier.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/categories', getSupplierCategories);
router.post('/categories', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createSupplierCategory);
router.get('/', getSuppliers);
router.get('/:id', getSupplierById);
router.post('/', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createSupplier);

module.exports = router;
