const { Router } = require('express');
const { getCustomers, createCustomer, getCustomerStatement, getInvoices, createInvoice, getPayments, createPayment, getSalesReturns, createSalesReturn } = require('../../controllers/sales.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { requireRoles } = require('../../middleware/rbac.middleware');

const router = Router();

router.use(authenticateToken);

router.get('/customers/statement', getCustomerStatement);
router.get('/customers', getCustomers);
router.post('/customers', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createCustomer);
router.get('/invoices', getInvoices);
router.post('/invoices', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createInvoice);
router.get('/payments', getPayments);
router.post('/payments', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createPayment);
router.get('/returns', getSalesReturns);
router.post('/returns', requireRoles(['OWNER_ADMIN', 'BRANCH_MANAGER', 'MARKETING_EMPLOYEE']), createSalesReturn);

module.exports = router;
