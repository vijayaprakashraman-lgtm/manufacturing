const { Router } = require('express');
const { getEmployees, getEmployeeById, createEmployee, updateEmployee, updateEmployeeStatus, getEmployeeSummary, linkUserAccount, updateEmployeeTarget, getEmployeeHistory } = require('../../controllers/employee.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/summary', getEmployeeSummary);
router.get('/', getEmployees);
router.get('/:id/history', getEmployeeHistory);
router.get('/:id', getEmployeeById);
router.post('/', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), createEmployee);
router.put('/:id', requireRoles(['OWNER_ADMIN']), updateEmployee);
router.patch('/:id/status', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), updateEmployeeStatus);
router.patch('/:id/target', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER']), updateEmployeeTarget);
router.post('/:id/link-user', requireRoles(['OWNER_ADMIN']), linkUserAccount);

module.exports = router;

module.exports = router;
