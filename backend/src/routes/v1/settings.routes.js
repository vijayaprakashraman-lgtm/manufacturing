const { Router } = require('express');
const { getAuditLogs, getCompanySettings, updateCompanySettings } = require('../../controllers/settings.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/audit-logs', getAuditLogs);
router.get('/company', getCompanySettings);
router.put('/company', updateCompanySettings);

module.exports = router;
