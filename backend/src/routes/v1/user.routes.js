const { Router } = require('express');
const { getUsers, createUser, updateUser, adminResetPassword, toggleStaffPermission } = require('../../controllers/user.controller');
const { getRoles } = require('../../controllers/superadmin.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/roles', getRoles);
router.get('/', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN', 'BRANCH_MANAGER']), getUsers);
router.post('/', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN', 'BRANCH_MANAGER']), createUser);
router.put('/:id', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), updateUser);
router.post('/:id/reset-password', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), adminResetPassword);
router.patch('/:id/staff-permission', requireRoles(['SUPER_ADMIN', 'OWNER_ADMIN']), toggleStaffPermission);

module.exports = router;
