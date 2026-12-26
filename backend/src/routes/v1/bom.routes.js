const { Router } = require('express');
const bomController = require('../../controllers/bom.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', bomController.getBOMs);
router.get('/:id', bomController.getBOMById);
router.post('/', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), bomController.createBOM);
router.post('/:id/submit', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), bomController.submitBOM);
router.post('/:id/approve', requireRoles(['OWNER_ADMIN']), bomController.approveBOM);
router.post('/:id/reject', requireRoles(['OWNER_ADMIN']), bomController.rejectBOM);
router.post('/:id/calculate', bomController.calculateBOM);

module.exports = router;
