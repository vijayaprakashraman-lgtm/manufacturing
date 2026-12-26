const { Router } = require('express');
const { getUnits, createUnit } = require('../../controllers/unit.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getUnits);
router.post('/', requireRoles(['OWNER_ADMIN']), createUnit);

module.exports = router;
