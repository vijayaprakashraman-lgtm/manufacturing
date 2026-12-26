const { Router } = require('express');
const { getTemplates, createTemplate, getInspections, createInspection, approveInspection, getNonConformances, createNonConformance } = require('../../controllers/quality.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/templates', getTemplates);
router.post('/templates', requireRoles(['OWNER_ADMIN']), createTemplate);
router.get('/inspections', getInspections);
router.post('/inspections', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createInspection);
router.post('/inspections/:id/approve', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), approveInspection);
router.get('/non-conformances', getNonConformances);
router.post('/non-conformances', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createNonConformance);

module.exports = router;
