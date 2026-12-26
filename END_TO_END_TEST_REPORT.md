# End-to-End Test Report

**System:** Villzone ERP  
**Focus:** End-to-End Workflow Execution & Database State Verification  

---

## 1. Production & Inventory Workflow Verification

1. **Owner Setup:** Created Product, Raw Materials, and Bill of Materials (BOM).
2. **Procurement:** Owner placed Raw Material Purchase Order; Goods Receipt created and credited raw material inventory.
3. **Branch Issue:** Owner approved raw material stock transfer to Branch.
4. **Production Planning:** Branch Manager created Production Plan and converted it into an Execution Batch.
5. **Material Issue:** Production Worker requested raw material issuance; backend deducted raw material balances.
6. **Execution & Batch Output:** Worker submitted production output report.
7. **Manager Approval:** Branch Manager confirmed batch completion; backend credited finished goods inventory.
8. **Invoicing:** Sales order invoiced and customer payment recorded.

**Status:** **PASS**

---

## 2. Database Cleanup & Setup Tests

- Database clean reset script ([reset-clean-db.js](file:///D:/Manifacturing/backend/src/reset-clean-db.js)) successfully wipes all demo entities (`npm run clean-db`).
- Owner account initialization script ([init-owner.js](file:///D:/Manifacturing/backend/src/init-owner.js)) creates/updates `manufacture@villzone.in` / `villzone!` (`npm run init-owner`).

**Status:** **PASS**
