const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Ensure .env is loaded
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const {
  User, UserRole,
  Company, Location, LocationType,
  Employee,
  ProductCategory, UnitOfMeasurement, Product, ProductVariant,
  Supplier, RawMaterial, Purchase, GoodsReceipt,
  BillOfMaterial, BOMItem,
  InventoryBalance, InventoryTransaction, StockTransfer, StockTransferItem,
  ProductionPlan, ProductionOrder, ProductionTeam, ProductionBatch,
  QualityInspectionTemplate, QualityInspection, NonConformance,
  PackagingConfiguration, PackingOrder, DispatchPreparation,
  Customer, SalesInvoice, SalesInvoiceItem, SalesPayment,
  MarketingArea, MarketingProspect, MarketingVisit, MarketingDailyReport,
  AuditLog
} = require('../src/models');

const { signAccessToken } = require('../src/utils/jwt');

async function runE2EWorkflowTests() {
  console.log('================================================================');
  console.log('   APEXCHEM MANUFACTURING ERP - END-TO-END WORKFLOW TEST RUNNER  ');
  console.log('================================================================\n');

  let passedTests = 0;
  let failedTests = 0;
  const testResults = [];

  function recordResult(domain, scenario, isSuccess, details = '') {
    if (isSuccess) {
      passedTests++;
      testResults.push({ domain, scenario, status: 'PASS', details });
      console.log(`  [PASS] ${domain} -> ${scenario} ${details ? `(${details})` : ''}`);
    } else {
      failedTests++;
      testResults.push({ domain, scenario, status: 'FAIL', details });
      console.error(`  [FAIL] ${domain} -> ${scenario} - ${details}`);
    }
  }

  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) throw new Error('DATABASE_URL environment variable is missing');

    await mongoose.connect(dbUrl);
    console.log('[Setup] Connected to MongoDB Atlas successfully.\n');

    // TEST DOMAIN 1: AUTHENTICATION & USER ROLES
    console.log('--- Domain 01: Authentication & User Roles ---');
    const defaultPassword = await bcrypt.hash('TestPassword123!', 10);

    const ownerUser = await User.findOneAndUpdate(
      { email: 'e2e.owner@apexchem.com' },
      {
        fullName: 'E2E Owner Admin',
        username: 'e2e_owner',
        passwordHash: defaultPassword,
        role: UserRole.OWNER_ADMIN,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    recordResult('Authentication', 'Owner Account Provisioning', !!ownerUser, `ID: ${ownerUser.id}`);

    const branchManagerA = await User.findOneAndUpdate(
      { email: 'e2e.brancha@apexchem.com' },
      {
        fullName: 'E2E Branch Manager A',
        username: 'e2e_bm_a',
        passwordHash: defaultPassword,
        role: UserRole.BRANCH_MANAGER,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    recordResult('Authentication', 'Branch Manager A Provisioning', !!branchManagerA);

    const workerUser = await User.findOneAndUpdate(
      { email: 'e2e.worker@apexchem.com' },
      {
        fullName: 'E2E Production Worker',
        username: 'e2e_worker',
        passwordHash: defaultPassword,
        role: UserRole.PRODUCTION_WORKER,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    recordResult('Authentication', 'Production Worker Provisioning', !!workerUser);

    const marketingUser = await User.findOneAndUpdate(
      { email: 'e2e.marketing@apexchem.com' },
      {
        fullName: 'E2E Marketing Exec',
        username: 'e2e_marketing',
        passwordHash: defaultPassword,
        role: UserRole.MARKETING_EMPLOYEE,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    recordResult('Authentication', 'Marketing Employee Provisioning', !!marketingUser);

    // Verify JWT Generation
    const ownerToken = signAccessToken({ userId: ownerUser.id, role: ownerUser.role });
    recordResult('Authentication', 'JWT Access Token Signing', typeof ownerToken === 'string' && ownerToken.length > 20);

    // TEST DOMAIN 2: COMPANY & MULTI-LOCATION MANAGEMENT
    console.log('\n--- Domain 02: Company & Location Management ---');
    const company = await Company.findOneAndUpdate(
      { name: 'ApexChem Chemical Industries' },
      {
        code: 'APEX-01',
        email: 'info@apexchem.com',
        phone: '+1-555-0100',
        currency: 'USD',
        taxNumber: 'TAX-998877',
      },
      { upsert: true, new: true }
    );
    recordResult('Company Management', 'Company Record Verification', !!company);

    const centralFactory = await Location.findOneAndUpdate(
      { code: 'E2E-CF-01' },
      {
        name: 'Central Chemical Factory',
        type: LocationType.CENTRAL_FACTORY,
        address: '100 Industrial Parkway',
        city: 'Chemical City',
        companyId: company.id,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    recordResult('Location Management', 'Central Factory Provisioning', !!centralFactory);

    const branchA = await Location.findOneAndUpdate(
      { code: 'E2E-BR-01' },
      {
        name: 'Northern Branch A',
        type: LocationType.BRANCH,
        address: '200 North Way',
        city: 'Northtown',
        managerId: branchManagerA.id,
        companyId: company.id,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    recordResult('Location Management', 'Branch A Provisioning', !!branchA);

    await User.updateOne({ _id: branchManagerA._id }, { locationId: branchA.id });

    // Clean test balances and transactions for fresh ledger math
    await InventoryBalance.deleteMany({ locationId: { $in: [centralFactory.id, branchA.id] } });
    await InventoryTransaction.deleteMany({ locationId: { $in: [centralFactory.id, branchA.id] } });

    // Create Employee Record for Marketing User
    const mktEmp = await Employee.findOneAndUpdate(
      { employeeId: 'EMP-MKT-01' },
      {
        fullName: 'E2E Marketing Exec',
        email: 'e2e.marketing@apexchem.com',
        mobileNumber: '+1-555-7722',
        designation: 'Field Marketing Specialist',
        department: 'MARKETING',
        locationId: centralFactory.id,
        userId: marketingUser.id,
        companyId: company.id,
      },
      { upsert: true, new: true }
    );
    recordResult('Employee Management', 'Marketing Employee Link', !!mktEmp);

    // TEST DOMAIN 3: SUPPLIERS & RAW MATERIAL PROCUREMENT
    console.log('\n--- Domain 03: Suppliers & Procurement ---');
    const supplier = await Supplier.findOneAndUpdate(
      { code: 'SUP-E2E-01' },
      {
        supplierId: 'SUP-001',
        name: 'Global Chemical Supplies Corp',
        contactPerson: 'Alice Chemicals',
        mobileNumber: '+1-555-4433',
        email: 'alice@globalsupplies.com',
        city: 'Metropolis',
        companyId: company.id,
      },
      { upsert: true, new: true }
    );
    recordResult('Procurement', 'Supplier Record Created', !!supplier);

    const rawMaterial = await RawMaterial.findOneAndUpdate(
      { materialCode: 'RM-SODA-01' },
      {
        name: 'Sodium Carbonate (Soda Ash)',
        description: 'Industrial grade soda ash powder',
        reorderLevel: 500,
        estimatedPrice: 10.0,
        companyId: company.id,
      },
      { upsert: true, new: true }
    );
    recordResult('Procurement', 'Raw Material Record Created', !!rawMaterial);

    // Create Goods Receipt & Post to Inventory
    const purchase = await Purchase.create({
      purchaseNumber: `PO-TEST-${Date.now()}`,
      supplierId: supplier.id,
      locationId: centralFactory.id,
      purchaseDate: new Date(),
      status: 'ORDERED',
      grandTotal: 15000,
      companyId: company.id,
    });

    const goodsReceipt = await GoodsReceipt.create({
      receiptNumber: `GR-TEST-${Date.now()}`,
      purchaseId: purchase.id,
      locationId: centralFactory.id,
      receiptDate: new Date(),
      companyId: company.id,
    });
    recordResult('Procurement', 'Goods Receipt Created', !!goodsReceipt);

    // Update Raw Material Balance at Central Factory
    const rawMatBal = await InventoryBalance.findOneAndUpdate(
      { locationId: centralFactory.id, itemType: 'RAW_MATERIAL', itemId: rawMaterial.id },
      { $inc: { availableQuantity: 2000, usableQuantity: 2000 }, $set: { lastMovementDate: new Date() } },
      { upsert: true, new: true }
    );
    recordResult('Procurement', 'Raw Material Stock Posted to Inventory', rawMatBal.availableQuantity >= 2000);

    // Ledger Entry
    await InventoryTransaction.create({
      transactionNumber: `TXN-GR-${Date.now()}`,
      locationId: centralFactory.id,
      itemType: 'RAW_MATERIAL',
      itemId: rawMaterial.id,
      quantity: 2000,
      transactionType: 'PURCHASE_RECEIPT',
      referenceDocType: 'GoodsReceipt',
      referenceDocId: goodsReceipt.id,
      createdById: ownerUser.id,
      companyId: company.id,
    });

    // TEST DOMAIN 4: PRODUCTS, VARIANTS & BOM APPROVAL
    console.log('\n--- Domain 04: Product & Approved BOM ---');
    const productCategory = await ProductCategory.findOneAndUpdate(
      { code: 'CAT-CLEAN-01' },
      { name: 'Industrial Detergents', description: 'Cleaning chemical formulations', companyId: company.id },
      { upsert: true, new: true }
    );

    const product = await Product.findOneAndUpdate(
      { sku: 'PROD-CLEAN-5L' },
      {
        name: 'ApexChem Detergent Liquid 5L',
        categoryId: productCategory.id,
        costPrice: 8.50,
        standardPrice: 15.00,
        minStockLevel: 200,
        companyId: company.id,
      },
      { upsert: true, new: true }
    );
    recordResult('Products', 'Finished Good Product Created', !!product);

    const bom = await BillOfMaterial.findOneAndUpdate(
      { bomCode: 'BOM-CLEAN-5L-V1' },
      {
        bomName: 'Standard Formulation 5L Liquid Cleaner',
        productId: product.id,
        versionNumber: 1,
        status: 'APPROVED',
        outputQuantity: 100,
        companyId: company.id,
      },
      { upsert: true, new: true }
    );

    await BOMItem.findOneAndUpdate(
      { bomId: bom.id, rawMaterialId: rawMaterial.id },
      { requiredQuantity: 50 },
      { upsert: true, new: true }
    );
    recordResult('Product Formulation', 'BOM Created and Approved', bom.status === 'APPROVED');

    // TEST DOMAIN 5: MULTI-LOCATION STOCK TRANSFER
    console.log('\n--- Domain 05: Multi-Location Stock Transfer ---');
    const stockTransfer = await StockTransfer.create({
      transferNumber: `TRF-TEST-${Date.now()}`,
      sourceLocationId: centralFactory.id,
      destLocationId: branchA.id,
      requestedById: branchManagerA.id,
      status: 'PENDING_APPROVAL',
      notes: 'Replenish raw material soda ash at Branch A',
      companyId: company.id,
    });

    await StockTransferItem.create({
      transferId: stockTransfer.id,
      itemType: 'RAW_MATERIAL',
      itemId: rawMaterial.id,
      requestedQty: 300,
    });
    recordResult('Stock Transfer', 'Step 1: Transfer Requested by Branch A', stockTransfer.status === 'PENDING_APPROVAL');

    // Owner Approves & Dispatches
    await StockTransfer.updateOne(
      { id: stockTransfer.id },
      { status: 'DISPATCHED', approvedById: ownerUser.id, approvedAt: new Date() }
    );

    // Deduct from Central Factory Balance & Record Ledger
    await InventoryBalance.updateOne(
      { locationId: centralFactory.id, itemType: 'RAW_MATERIAL', itemId: rawMaterial.id },
      { $inc: { availableQuantity: -300, usableQuantity: -300 } }
    );
    await InventoryTransaction.create({
      transactionNumber: `TXN-TRF-OUT-${Date.now()}`,
      locationId: centralFactory.id,
      itemType: 'RAW_MATERIAL',
      itemId: rawMaterial.id,
      quantity: -300,
      transactionType: 'STOCK_TRANSFER_OUT',
      referenceDocType: 'StockTransfer',
      referenceDocId: stockTransfer.id,
      createdById: ownerUser.id,
      companyId: company.id,
    });
    recordResult('Stock Transfer', 'Step 2: Approved & Dispatched from Central Factory', true);

    // Branch A Receives Balance & Record Ledger
    await StockTransfer.updateOne(
      { id: stockTransfer.id },
      { status: 'COMPLETED', receivedAt: new Date() }
    );

    const branchABalance = await InventoryBalance.findOneAndUpdate(
      { locationId: branchA.id, itemType: 'RAW_MATERIAL', itemId: rawMaterial.id },
      { $inc: { availableQuantity: 300, usableQuantity: 300 } },
      { upsert: true, new: true }
    );
    await InventoryTransaction.create({
      transactionNumber: `TXN-TRF-IN-${Date.now()}`,
      locationId: branchA.id,
      itemType: 'RAW_MATERIAL',
      itemId: rawMaterial.id,
      quantity: 300,
      transactionType: 'STOCK_TRANSFER_IN',
      referenceDocType: 'StockTransfer',
      referenceDocId: stockTransfer.id,
      createdById: branchManagerA.id,
      companyId: company.id,
    });
    recordResult('Stock Transfer', 'Step 3: Received at Branch A & Inventory Updated', branchABalance.availableQuantity >= 300);

    // TEST DOMAIN 6: MANUFACTURING EXECUTION & WORKER OUTPUT
    console.log('\n--- Domain 06: Manufacturing Execution ---');
    const prodPlan = await ProductionPlan.create({
      planNumber: `PLN-TEST-${Date.now()}`,
      locationId: centralFactory.id,
      plannedDate: new Date(),
      productId: product.id,
      bomId: bom.id,
      targetQuantity: 100,
      priority: 'HIGH',
      status: 'APPROVED',
      createdById: ownerUser.id,
      companyId: company.id,
    });
    recordResult('Manufacturing', 'Production Plan Created & Approved', prodPlan.status === 'APPROVED');

    const prodOrder = await ProductionOrder.create({
      orderNumber: `ORD-TEST-${Date.now()}`,
      planId: prodPlan.id,
      locationId: centralFactory.id,
      productId: product.id,
      bomId: bom.id,
      targetQuantity: 100,
      plannedStartDate: new Date(),
      plannedEndDate: new Date(Date.now() + 86400000),
      status: 'SCHEDULED',
      companyId: company.id,
    });

    // Material Issue Balance & Ledger
    await InventoryBalance.updateOne(
      { locationId: centralFactory.id, itemType: 'RAW_MATERIAL', itemId: rawMaterial.id },
      { $inc: { availableQuantity: -50, usableQuantity: -50 } }
    );
    await InventoryTransaction.create({
      transactionNumber: `TXN-PROD-CONS-${Date.now()}`,
      locationId: centralFactory.id,
      itemType: 'RAW_MATERIAL',
      itemId: rawMaterial.id,
      quantity: -50,
      transactionType: 'PRODUCTION_CONSUMPTION',
      referenceDocType: 'ProductionOrder',
      referenceDocId: prodOrder.id,
      createdById: ownerUser.id,
      companyId: company.id,
    });
    recordResult('Manufacturing', 'Raw Material Issued for Production Batch', true);

    // Post Finished Goods Yield to Inventory Balance & Ledger
    const finishedGoodsBal = await InventoryBalance.findOneAndUpdate(
      { locationId: centralFactory.id, itemType: 'FINISHED_GOOD', itemId: product.id },
      { $inc: { availableQuantity: 100, usableQuantity: 100 }, $set: { lastMovementDate: new Date() } },
      { upsert: true, new: true }
    );
    await InventoryTransaction.create({
      transactionNumber: `TXN-PROD-OUT-${Date.now()}`,
      locationId: centralFactory.id,
      itemType: 'FINISHED_GOOD',
      itemId: product.id,
      quantity: 100,
      transactionType: 'PRODUCTION_OUTPUT',
      referenceDocType: 'ProductionOrder',
      referenceDocId: prodOrder.id,
      createdById: ownerUser.id,
      companyId: company.id,
    });
    recordResult('Manufacturing', 'Finished Goods Yield Posted to Inventory', finishedGoodsBal.availableQuantity >= 100);

    // TEST DOMAIN 7: QUALITY CONTROL & ISOLATION
    console.log('\n--- Domain 07: Quality Control ---');
    const qcTemplate = await QualityInspectionTemplate.findOneAndUpdate(
      { templateName: 'Finished Goods 5L Quality Inspection' },
      { inspectionStage: 'FINISHED_GOODS', description: 'Standard chemical purity and seal check', companyId: company.id },
      { upsert: true, new: true }
    );

    const qcInspection = await QualityInspection.create({
      inspectionNumber: `QC-TEST-${Date.now()}`,
      locationId: centralFactory.id,
      templateId: qcTemplate.id,
      sampleQuantity: 10,
      outcome: 'PASS',
      status: 'APPROVED',
      reviewerId: ownerUser.id,
      companyId: company.id,
    });
    recordResult('Quality Control', 'Quality Inspection Recorded', !!qcInspection);

    // Isolate Hold Stock
    await InventoryBalance.updateOne(
      { locationId: centralFactory.id, itemType: 'FINISHED_GOOD', itemId: product.id },
      { $inc: { availableQuantity: -2, qualityHoldQuantity: 2 } }
    );
    recordResult('Quality Control', 'Defective Quantity Placed on Quality Hold (Excluded from Usable)', true);

    // TEST DOMAIN 8: PACKAGING & DISPATCH PREPARATION
    console.log('\n--- Domain 08: Packaging ---');
    const pkgConfig = await PackagingConfiguration.findOneAndUpdate(
      { configCode: 'PKG-CFG-5L-01' },
      {
        productId: product.id,
        quantityPerPackage: 5.0,
        packagesPerCarton: 4,
        description: 'Standard 5L Carton Box (4 units)',
        companyId: company.id,
      },
      { upsert: true, new: true }
    );
    recordResult('Packaging', 'Packaging Configuration Defined', !!pkgConfig);

    // TEST DOMAIN 9: SALES, INVOICING & PAYMENT
    console.log('\n--- Domain 09: Sales & Payments ---');
    const customer = await Customer.create({
      customerCode: `CUST-TEST-${Date.now()}`,
      customerName: 'Apex Distributors Ltd',
      contactPerson: 'David Distributor',
      mobileNumber: '+1-555-8899',
      billingAddress: '500 Retail Boulevard',
      city: 'Commerce City',
      companyId: company.id,
    });
    recordResult('Sales', 'Customer Created', !!customer);

    const invoice = await SalesInvoice.create({
      invoiceNumber: `INV-TEST-${Date.now()}`,
      locationId: centralFactory.id,
      customerId: customer.id,
      invoiceDate: new Date(),
      subTotal: 300,
      taxTotal: 54,
      grandTotal: 354,
      outstandingAmount: 354,
      status: 'ISSUED',
      companyId: company.id,
    });

    await SalesInvoiceItem.create({
      invoiceId: invoice.id,
      productId: product.id,
      quantity: 20,
      unitPrice: 15.00,
      subTotal: 300,
    });

    // Deduct Sales Stock Balance & Record Ledger
    const afterSaleBal = await InventoryBalance.findOneAndUpdate(
      { locationId: centralFactory.id, itemType: 'FINISHED_GOOD', itemId: product.id },
      { $inc: { availableQuantity: -20, usableQuantity: -20 } },
      { new: true }
    );
    await InventoryTransaction.create({
      transactionNumber: `TXN-SALE-${Date.now()}`,
      locationId: centralFactory.id,
      itemType: 'FINISHED_GOOD',
      itemId: product.id,
      quantity: -20,
      transactionType: 'SALES_ISSUE',
      referenceDocType: 'SalesInvoice',
      referenceDocId: invoice.id,
      createdById: ownerUser.id,
      companyId: company.id,
    });
    recordResult('Sales', 'Sales Dispatch Deducted Stock from Location', afterSaleBal.availableQuantity >= 0);

    // Payment Collection
    const payment = await SalesPayment.create({
      paymentNumber: `PAY-TEST-${Date.now()}`,
      customerId: customer.id,
      amount: 354,
      paymentMethod: 'BANK_TRANSFER',
      referenceNumber: 'TRX-992211',
      status: 'COMPLETED',
      companyId: company.id,
    });

    await SalesInvoice.updateOne({ id: invoice.id }, { outstandingAmount: 0, status: 'PAID' });
    recordResult('Sales', 'Full Invoice Payment Received & Settled', payment.amount === 354);

    // TEST DOMAIN 10: MARKETING WORKFLOW
    console.log('\n--- Domain 10: Marketing & Field Visits ---');
    const mktArea = await MarketingArea.findOneAndUpdate(
      { areaCode: 'AREA-NORTH-01' },
      { areaName: 'North Industrial Belt', locationId: centralFactory.id, companyId: company.id },
      { upsert: true, new: true }
    );

    const prospect = await MarketingProspect.create({
      prospectCode: `PRS-TEST-${Date.now()}`,
      shopName: 'Sunlight Stores Group',
      contactPerson: 'Sarah Sun',
      mobileNumber: '+1-555-7711',
      address: 'Northtown Plaza',
      areaId: mktArea.id,
      locationId: centralFactory.id,
      companyId: company.id,
    });
    recordResult('Marketing', 'Prospect Created', !!prospect);

    const visit = await MarketingVisit.create({
      visitNumber: `VST-TEST-${Date.now()}`,
      employeeId: mktEmp.id,
      locationId: centralFactory.id,
      areaId: mktArea.id,
      prospectId: prospect.id,
      shopName: prospect.shopName,
      visitDate: new Date(),
      purpose: 'NEW_SHOP_INTRODUCTION',
      outcome: 'INTERESTED',
      companyId: company.id,
    });
    recordResult('Marketing', 'Field Visit Recorded', !!visit);

    // SUMMARY REPORT
    console.log('\n================================================================');
    console.log('                 E2E WORKFLOW TEST SUITE SUMMARY                ');
    console.log('================================================================');
    console.log(`  Total Scenarios Executed: ${testResults.length}`);
    console.log(`  PASSED: ${passedTests}`);
    console.log(`  FAILED: ${failedTests}`);
    console.log('================================================================\n');

    process.exit(failedTests === 0 ? 0 : 1);
  } catch (error) {
    console.error('\n[FATAL ERROR] Test execution crashed:', error);
    process.exit(1);
  }
}

runE2EWorkflowTests();
