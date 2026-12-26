const { Router } = require('express');
const { getProducts, getProductById, createProduct, updateProduct, createVariant } = require('../../controllers/product.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createProduct);
router.put('/:id', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), updateProduct);
router.post('/:id/variants', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createVariant);

module.exports = router;
