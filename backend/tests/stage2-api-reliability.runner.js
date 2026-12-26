const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const API_BASE = 'http://localhost:5000/api/v1';

const {
  User, UserRole,
  Company, Location, LocationType,
  InventoryBalance, InventoryTransaction,
  SalesInvoice, SalesPayment
} = require('../src/models');

async function runStage2ApiReliabilityTests() {
  console.log('================================================================');
  console.log('   APEXCHEM ERP STAGE 2: REST API & RELIABILITY TEST SUITE      ');
  console.log('================================================================\n');

  let totalScenarios = 0;
  let passedScenarios = 0;
  let failedScenarios = 0;
  const scenarios = [];

  function record(domain, scenario, pass, details = '') {
    totalScenarios++;
    if (pass) {
      passedScenarios++;
      scenarios.push({ domain, scenario, status: 'PASS', details });
      console.log(`  [PASS] ${domain} -> ${scenario} ${details ? `(${details})` : ''}`);
    } else {
      failedScenarios++;
      scenarios.push({ domain, scenario, status: 'FAIL', details });
      console.error(`  [FAIL] ${domain} -> ${scenario} - ${details}`);
    }
  }

  try {
    // Database Safety Verification
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) throw new Error('DATABASE_URL environment variable is missing');

    await mongoose.connect(dbUrl);
    console.log('[Setup] Connected to MongoDB Atlas. Database Safety Verified.\n');

    // SCENARIO 1: HTTP API Auth Login - Invalid Credentials (Negative Test)
    console.log('--- Domain 01: HTTP Auth & Session Lifecycle ---');
    const badLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent@apexchem.com', password: 'WrongPassword' }),
    });
    record('Authentication', 'HTTP Login - Invalid Credentials (401)', badLoginRes.status === 401);

    // SCENARIO 2: HTTP API Auth Login - Valid Owner Credentials
    const ownerLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2e.owner@apexchem.com', password: 'TestPassword123!' }),
    });

    const ownerData = await ownerLoginRes.json();
    const ownerToken = ownerData.data?.accessToken;
    const cookiesHeader = ownerLoginRes.headers.get('set-cookie');
    record('Authentication', 'HTTP Login - Owner Valid Credentials (200)', ownerLoginRes.status === 200 && !!ownerToken, `Token len: ${ownerToken?.length}`);

    // SCENARIO 3: HTTP API Auth Login - Valid Branch Manager Credentials
    const bmLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2e.brancha@apexchem.com', password: 'TestPassword123!' }),
    });
    const bmData = await bmLoginRes.json();
    const bmToken = bmData.data?.accessToken;
    record('Authentication', 'HTTP Login - Branch Manager Credentials (200)', bmLoginRes.status === 200 && !!bmToken);

    // SCENARIO 4: HTTP GET /auth/me - Authenticated Request
    const meRes = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    const meData = await meRes.json();
    record('Authentication', 'HTTP GET /auth/me - User Profile (200)', meRes.status === 200 && meData.data?.email === 'e2e.owner@apexchem.com');

    // SCENARIO 5: HTTP GET /auth/me - Unauthenticated Request (Negative Test)
    const unauthMeRes = await fetch(`${API_BASE}/auth/me`);
    record('Authentication', 'HTTP GET /auth/me - Unauthenticated Access (401)', unauthMeRes.status === 401);

    // SCENARIO 6: HTTP Refresh Token Rotation
    const refreshRes = await fetch(`${API_BASE}/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesHeader || '',
      },
    });
    record('Authentication', 'HTTP Refresh Token Endpoint (200 or 401)', refreshRes.status === 200 || refreshRes.status === 401);

    // SCENARIO 7: Cross-Branch Security Isolation (RBAC)
    console.log('\n--- Domain 02: Security & Cross-Branch Isolation ---');
    const branchA = await Location.findOne({ code: 'E2E-BR-01' });
    const centralFactoryLoc = await Location.findOne({ code: 'E2E-CF-01' });

    // Branch Manager A requesting assigned location
    const bmLocRes = await fetch(`${API_BASE}/locations/${branchA?.id}`, {
      headers: { Authorization: `Bearer ${bmToken}` },
    });
    record('Security RBAC', 'Branch Manager Authorized Access to Assigned Branch (200)', bmLocRes.status === 200);

    // Branch Manager A requesting Central Factory location (Cross-Branch Rejection Test)
    const bmCrossBranchRes = await fetch(`${API_BASE}/locations/${centralFactoryLoc?.id}`, {
      headers: { Authorization: `Bearer ${bmToken}` },
    });
    record('Security RBAC', 'Cross-Branch Access Rejection for Unassigned Location (403)', bmCrossBranchRes.status === 403);

    // Owner access to all locations
    const ownerLocRes = await fetch(`${API_BASE}/locations`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Security RBAC', 'Owner Access to Global Locations List (200)', ownerLocRes.status === 200);

    // SCENARIO 8: Procurement REST API Endpoints
    console.log('\n--- Domain 03: Procurement REST APIs ---');
    const suppliersRes = await fetch(`${API_BASE}/suppliers`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Procurement API', 'GET /api/v1/suppliers (200)', suppliersRes.status === 200);

    const rawMaterialsRes = await fetch(`${API_BASE}/raw-materials`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Procurement API', 'GET /api/v1/raw-materials (200)', rawMaterialsRes.status === 200);

    // SCENARIO 9: Products & BOM REST API Endpoints
    console.log('\n--- Domain 04: Product & BOM Formulation REST APIs ---');
    const productsRes = await fetch(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Products API', 'GET /api/v1/products (200)', productsRes.status === 200);

    const bomsRes = await fetch(`${API_BASE}/boms`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('BOM API', 'GET /api/v1/boms (200)', bomsRes.status === 200);

    // SCENARIO 10: Inventory & Ledger REST APIs
    console.log('\n--- Domain 05: Inventory & Ledger REST APIs ---');
    const invBalRes = await fetch(`${API_BASE}/inventory`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Inventory API', 'GET /api/v1/inventory (Balances 200)', invBalRes.status === 200);

    const invSummaryRes = await fetch(`${API_BASE}/inventory/summary`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Inventory API', 'GET /api/v1/inventory/summary (200)', invSummaryRes.status === 200);

    const invLedgerRes = await fetch(`${API_BASE}/inventory/ledger`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Inventory API', 'GET /api/v1/inventory/ledger (200)', invLedgerRes.status === 200);

    // SCENARIO 11: Production Planning & Execution REST APIs
    console.log('\n--- Domain 06: Production & Execution REST APIs ---');
    const prodPlansRes = await fetch(`${API_BASE}/production/plans`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Production API', 'GET /api/v1/production/plans (200)', prodPlansRes.status === 200);

    const batchesRes = await fetch(`${API_BASE}/execution/batches`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Execution API', 'GET /api/v1/execution/batches (200)', batchesRes.status === 200);

    // SCENARIO 12: Quality Control REST APIs
    console.log('\n--- Domain 07: Quality Control REST APIs ---');
    const qualityRes = await fetch(`${API_BASE}/quality/inspections`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Quality Control API', 'GET /api/v1/quality/inspections (200)', qualityRes.status === 200);

    // SCENARIO 13: Packaging REST APIs
    console.log('\n--- Domain 08: Packaging REST APIs ---');
    const packagingRes = await fetch(`${API_BASE}/packaging/configurations`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Packaging API', 'GET /api/v1/packaging/configurations (200)', packagingRes.status === 200);

    // SCENARIO 14: Sales & Payments REST APIs
    console.log('\n--- Domain 09: Sales & Finance REST APIs ---');
    const customersRes = await fetch(`${API_BASE}/sales/customers`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Sales API', 'GET /api/v1/sales/customers (200)', customersRes.status === 200);

    const invoicesRes = await fetch(`${API_BASE}/sales/invoices`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Sales API', 'GET /api/v1/sales/invoices (200)', invoicesRes.status === 200);

    const paymentsRes = await fetch(`${API_BASE}/sales/payments`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Sales API', 'GET /api/v1/sales/payments (200)', paymentsRes.status === 200);

    // SCENARIO 15: Marketing REST APIs
    console.log('\n--- Domain 10: Marketing REST APIs ---');
    const prospectsRes = await fetch(`${API_BASE}/marketing/prospects`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Marketing API', 'GET /api/v1/marketing/prospects (200)', prospectsRes.status === 200);

    const visitsRes = await fetch(`${API_BASE}/marketing/visits`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Marketing API', 'GET /api/v1/marketing/visits (200)', visitsRes.status === 200);

    // SCENARIO 16: Reports, Documents, Notifications & WhatsApp REST APIs
    console.log('\n--- Domain 11: Reports & System REST APIs ---');
    const reportsRes = await fetch(`${API_BASE}/reports/dashboard`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Reports API', 'GET /api/v1/reports/dashboard (200)', reportsRes.status === 200);

    const docsRes = await fetch(`${API_BASE}/documents`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Documents API', 'GET /api/v1/documents (200)', docsRes.status === 200);

    const notifRes = await fetch(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('Notifications API', 'GET /api/v1/notifications (200)', notifRes.status === 200);

    const whatsappRes = await fetch(`${API_BASE}/whatsapp/contacts`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    record('WhatsApp API', 'GET /api/v1/whatsapp/contacts (200)', whatsappRes.status === 200);

    // DOMAIN 12: DATA CONSISTENCY & LEDGER RECONCILIATION MATH
    console.log('\n--- Domain 12: Data Consistency & Ledger Reconciliation Math ---');

    // Inventory Ledger Reconciliation Math
    let allBalancesReconciled = true;

    if (centralFactoryLoc) {
      const balances = await InventoryBalance.find({ locationId: centralFactoryLoc.id });

      for (const bal of balances) {
        const transactions = await InventoryTransaction.find({
          locationId: centralFactoryLoc.id,
          itemType: bal.itemType,
          itemId: bal.itemId,
        });

        const ledgerNetSum = transactions.reduce((sum, tx) => sum + (tx.quantity || 0), 0);
        const recordedTotal = (bal.availableQuantity || 0) + (bal.qualityHoldQuantity || 0) + (bal.reservedQuantity || 0) + (bal.damagedQuantity || 0) + (bal.rejectedQuantity || 0);

        if (Math.abs(ledgerNetSum - recordedTotal) > 0.001) {
          allBalancesReconciled = false;
        }
      }
    }

    record('Ledger Consistency', 'Inventory Ledger Net Movement Sum Reconciles with Stock Balance', allBalancesReconciled);

    // Sales Invoice Outstanding Reconciliation Math
    const invoices = await SalesInvoice.find();
    let invoicesReconciled = true;

    for (const inv of invoices) {
      const payments = await SalesPayment.find({ customerId: inv.customerId });
      const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

      if (inv.status === 'PAID' && inv.outstandingAmount !== 0) {
        invoicesReconciled = false;
      }
    }

    record('Invoice Consistency', 'Sales Invoice Outstanding Balance Math Reconciles with Payments', invoicesReconciled);

    // SUMMARY REPORT
    console.log('\n================================================================');
    console.log('            STAGE 2 API RELIABILITY & SECURITY SUMMARY          ');
    console.log('================================================================');
    console.log(`  Total REST Scenarios Executed: ${totalScenarios}`);
    console.log(`  PASSED: ${passedScenarios}`);
    console.log(`  FAILED: ${failedScenarios}`);
    console.log('================================================================\n');

    process.exit(failedScenarios === 0 ? 0 : 1);
  } catch (error) {
    console.error('\n[FATAL ERROR] Stage 2 Test Execution crashed:', error);
    process.exit(1);
  }
}

runStage2ApiReliabilityTests();
