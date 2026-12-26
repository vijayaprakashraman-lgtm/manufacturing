const { Router } = require('express');
const { getCategories, createCategory, updateCategory } = require('../../controllers/category.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getCategories);
router.post('/', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createCategory);
router.put('/:id', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), updateCategory);

module.exports = router;
