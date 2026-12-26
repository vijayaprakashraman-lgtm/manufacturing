const { Router } = require('express');
const { getExecutionBatches, createExecutionBatch, startBatch, startWork, takeBreak, resumeWork, endWork, issueMaterialsForBatch, submitOutputReport, confirmBatchCompletion, rejectBatchCompletion, createMaterialReturn, createWastageReport } = require('../../controllers/execution.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/batches', getExecutionBatches);
router.post('/orders/:orderId/batches', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createExecutionBatch);
router.post('/batches/:id/start', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), startBatch);
router.post('/batches/:id/work/start', startWork);
router.post('/batches/:id/work/break', takeBreak);
router.post('/batches/:id/work/resume', resumeWork);
router.post('/batches/:id/work/end', endWork);
router.post('/batches/:id/material-issues', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), issueMaterialsForBatch);
router.post('/batches/:id/material-returns', createMaterialReturn);
router.post('/batches/:id/wastage-reports', createWastageReport);
router.post('/batches/:id/output-reports', submitOutputReport);
router.post('/batches/:id/complete', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), confirmBatchCompletion);
router.post('/batches/:id/approve', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), confirmBatchCompletion);
router.post('/batches/:id/reject', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), rejectBatchCompletion);

module.exports = router;
