const { Router } = require('express');
const { getCompanyProfile, updateCompanyProfile } = require('../../controllers/company.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getCompanyProfile);
router.put('/', requireRoles(['OWNER_ADMIN']), updateCompanyProfile);

module.exports = router;
