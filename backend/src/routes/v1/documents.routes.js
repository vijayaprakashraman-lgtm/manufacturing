const { Router } = require('express');
const { getDocuments, uploadDocument, downloadDocument } = require('../../controllers/documents.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/', getDocuments);
router.post('/upload', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), uploadDocument);
router.get('/:id/download', downloadDocument);

module.exports = router;
