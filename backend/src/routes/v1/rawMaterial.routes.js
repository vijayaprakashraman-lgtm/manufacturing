const { Router } = require('express');
const { getRawMaterials, getRawMaterialById, createRawMaterial, getRawMaterialCategories, createRawMaterialCategory, assignSupplierMaterial } = require('../../controllers/rawMaterial.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles, requireInventoryAccess } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/categories', getRawMaterialCategories);
router.post('/categories', requireInventoryAccess, createRawMaterialCategory);
router.post('/supplier-mapping', requireInventoryAccess, assignSupplierMaterial);
router.get('/', getRawMaterials);
router.get('/:id', getRawMaterialById);
router.post('/', requireInventoryAccess, createRawMaterial);

module.exports = router;
