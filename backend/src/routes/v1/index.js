const { Router } = require('express');
const healthRouter = require('./health.routes');
const authRouter = require('./auth.routes');
const superadminRouter = require('./superadmin.routes');
const userRouter = require('./user.routes');
const companyRouter = require('./company.routes');
const locationRouter = require('./location.routes');
const employeeRouter = require('./employee.routes');
const categoryRouter = require('./category.routes');
const unitRouter = require('./unit.routes');
const productRouter = require('./product.routes');
const supplierRouter = require('./supplier.routes');
const rawMaterialRouter = require('./rawMaterial.routes');
const purchaseRouter = require('./purchase.routes');

const inventoryRouter = require('./inventory.routes');
const productionRouter = require('./production.routes');
const bomRouter = require('./bom.routes');
const executionRouter = require('./execution.routes');
const qualityRouter = require('./quality.routes');
const packagingRouter = require('./packaging.routes');
const salesRouter = require('./sales.routes');
const marketingRouter = require('./marketing.routes');
const reportsRouter = require('./reports.routes');
const whatsappRouter = require('./whatsapp.routes');
const documentsRouter = require('./documents.routes');
const settingsRouter = require('./settings.routes');

const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/super-admin', superadminRouter);
router.use('/users', userRouter);
router.use('/companies', companyRouter);
router.use('/locations', locationRouter);
router.use('/employees', employeeRouter);
router.use('/product-categories', categoryRouter);
router.use('/units', unitRouter);
router.use('/products', productRouter);
router.use('/suppliers', supplierRouter);
router.use('/raw-materials', rawMaterialRouter);
router.use('/purchases', purchaseRouter);

router.use('/inventory', inventoryRouter);
router.use('/production', productionRouter);
router.use('/boms', bomRouter);
router.use('/execution', executionRouter);
router.use('/quality', qualityRouter);
router.use('/packaging', packagingRouter);
router.use('/sales', salesRouter);
router.use('/marketing', marketingRouter);
router.use('/reports', reportsRouter);
router.use('/whatsapp', whatsappRouter);
router.use('/documents', documentsRouter);
router.use('/settings', settingsRouter);

module.exports = router;
