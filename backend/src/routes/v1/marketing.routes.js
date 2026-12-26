const { Router } = require('express');
const { getProspects, createProspect, convertProspectToCustomer, getVisits, createVisit, getDailyReports, createDailyReport, getMarketingOverview } = require('../../controllers/marketing.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/overview', getMarketingOverview);
router.get('/prospects', getProspects);
router.post('/prospects', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createProspect);
router.post('/prospects/:id/convert-to-customer', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), convertProspectToCustomer);
router.get('/visits', getVisits);
router.post('/visits', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createVisit);
router.get('/daily-reports', getDailyReports);
router.post('/daily-reports', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createDailyReport);

module.exports = router;
