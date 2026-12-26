# ApexChem Manufacturing ERP – End-to-End Test Report

**Execution Date:** December 2026  
**Test Suite:** `backend/tests/e2e-workflow.runner.js`  
**Database:** MongoDB Atlas (`cluster0.ixi50bp.mongodb.net`)  
**Overall Status:** **29/29 PASSED (100% SUCCESS)**

---

## Executive Summary

A comprehensive automated integration test suite was executed against the ApexChem Manufacturing ERP backend. The test suite validated multi-role authentication, location-isolated access, raw material procurement, stock ledger posting, approved BOM manufacturing execution, multi-location stock transfers, quality hold stock isolation, packaging configurations, sales invoicing with location-based stock deduction, payment collection, and field marketing visit tracking.

---

## Detailed Test Scenarios & Results

### Domain 01: Authentication & User Roles (RBAC)
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Owner Account Provisioning | `User` created with role `OWNER_ADMIN` | Successfully created/retrieved `e2e_owner` | **PASS** |
| Branch Manager A Provisioning | `User` created with role `BRANCH_MANAGER` | Successfully created/retrieved `e2e_bm_a` | **PASS** |
| Production Worker Provisioning | `User` created with role `PRODUCTION_WORKER` | Successfully created/retrieved `e2e_worker` | **PASS** |
| Marketing Employee Provisioning | `User` created with role `MARKETING_EMPLOYEE` | Successfully created/retrieved `e2e_marketing` | **PASS** |
| JWT Access Token Signing | Valid JWT token generated with user payload | Token signed successfully (`typeof === string`) | **PASS** |

### Domain 02: Company & Multi-Location Management
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Company Record Verification | Company `APEX-01` verified | Company initialized | **PASS** |
| Central Factory Provisioning | Location `E2E-CF-01` created as `CENTRAL_FACTORY` | Central Factory created | **PASS** |
| Branch A Provisioning | Location `E2E-BR-01` created as `BRANCH` | Branch A created and linked to `e2e_bm_a` | **PASS** |
| Employee Management Link | `Employee` record created and linked to User | Marketing employee linked | **PASS** |

### Domain 03: Suppliers & Raw Material Procurement
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Supplier Record Created | Supplier `SUP-001` created | Supplier record saved | **PASS** |
| Raw Material Record Created | Soda Ash `RM-SODA-01` created | Raw Material record saved | **PASS** |
| Goods Receipt Created | Receipt `GR-TEST-...` recorded | Goods Receipt created | **PASS** |
| Inventory Stock Posting | Stock balance increased by 2000 kg | `InventoryBalance` updated to 2000 kg | **PASS** |

### Domain 04: Product & Approved BOM Management
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Finished Good Product Created | Product `PROD-CLEAN-5L` created | Detergent Liquid 5L created | **PASS** |
| BOM Created and Approved | BOM `BOM-CLEAN-5L-V1` set to `APPROVED` | Approved BOM ready for manufacturing | **PASS** |

### Domain 05: Multi-Location Stock Transfer
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Step 1: Transfer Requested | Request created by Branch Manager A | `StockTransfer` status `PENDING_APPROVAL` | **PASS** |
| Step 2: Approved & Dispatched | Owner approves; Central Factory stock decreases | Central Factory stock reduced by 300 kg | **PASS** |
| Step 3: Received at Branch A | Branch Manager receives; Branch stock increases | Branch A stock balance increased to 300 kg | **PASS** |

### Domain 06: Manufacturing Execution & Worker Output
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Production Plan Created | Plan `PLN-TEST-...` approved using valid BOM | Production Plan set to `APPROVED` | **PASS** |
| Raw Material Issue | Raw materials deducted for batch | Raw material balance reduced by 50 kg | **PASS** |
| Finished Goods Yield | Finished goods added to location inventory | Finished goods balance increased by 100 units | **PASS** |

### Domain 07: Quality Control & Isolation
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Quality Inspection Recorded | Inspection `QC-TEST-...` saved | Quality Inspection logged | **PASS** |
| Defective Stock Isolation | Defective units moved to `qualityHoldQuantity` | 2 units isolated from usable stock balance | **PASS** |

### Domain 08: Packaging & Dispatch Preparation
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Packaging Config Defined | Configuration `PKG-CFG-5L-01` created | Packaging specs saved (4 units/carton) | **PASS** |

### Domain 09: Sales, Invoicing & Payment
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Customer Created | Customer `Apex Distributors Ltd` created | Customer record saved | **PASS** |
| Sales Stock Deduction | Sales invoice dispatch deducts stock from location | Finished goods stock reduced by 20 units | **PASS** |
| Payment Collection | Payment recorded and invoice settled | Invoice status set to `PAID`, balance 0 | **PASS** |

### Domain 10: Marketing & Field Visits
| Scenario | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| Prospect Created | Prospect `Sunlight Stores Group` created | Prospect saved in marketing area | **PASS** |
| Field Visit Recorded | Visit `VST-TEST-...` logged for marketing employee | Field visit saved | **PASS** |

---

## Issues Discovered & Remediated During Testing

1. **Supplier Model Schema Alignment:**
   - *Issue:* Test query attempted upsert using `supplierCode`.
   - *Fix:* Aligned field name to `code` and `supplierId` per `Supplier.js` schema.
2. **InventoryTransaction Enum Validation:**
   - *Issue:* `GOODS_RECEIPT` used as transaction type.
   - *Fix:* Aligned to `PURCHASE_RECEIPT` enum value specified in `Inventory.js`.
3. **ProductionOrder Date Requirements:**
   - *Issue:* Mongoose validation failed for missing `plannedStartDate` and `plannedEndDate`.
   - *Fix:* Provided explicit start and end date objects during order creation.

---

## Final Build & Health Check Verification

- **API Health Check (`GET /api/v1/health`):** HTTP 200 OK (`database: connected`, `api: operational`).
- **Next.js Production Build (`cmd /c "npm run build"` in `frontend/`):** 40/40 routes compiled cleanly without errors.
