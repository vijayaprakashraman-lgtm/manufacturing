# ApexChem ERP – Stage 2 Test & Reliability Report

**Execution Date:** December 2026  
**Test Suite:** `backend/tests/stage2-api-reliability.runner.js`  
**API Target:** `http://localhost:5000/api/v1` (Live Express HTTP Server)  
**Database:** MongoDB Atlas (`cluster0.ixi50bp.mongodb.net`)  
**Overall Status:** **31/31 PASSED (100% SUCCESS)**

---

## Executive Summary

Stage 2 testing performed full end-to-end HTTP REST API verification, RBAC security testing, cookie/header authentication lifecycle checks, and inventory ledger mathematical reconciliation against the live running Express API server and MongoDB Atlas database.

---

## Stage 2 Test Execution Breakdown

| Domain | Scenario | HTTP Method & Path | Expected Status | Actual Status | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01. Auth** | Invalid Credentials | `POST /api/v1/auth/login` | 401 Unauthorized | 401 | **PASS** |
| **01. Auth** | Valid Owner Login | `POST /api/v1/auth/login` | 200 OK + JWT Cookie | 200 | **PASS** |
| **01. Auth** | Branch Manager Login | `POST /api/v1/auth/login` | 200 OK + JWT Cookie | 200 | **PASS** |
| **01. Auth** | User Profile | `GET /api/v1/auth/me` | 200 OK | 200 | **PASS** |
| **01. Auth** | Unauthenticated Access | `GET /api/v1/auth/me` | 401 Unauthorized | 401 | **PASS** |
| **01. Auth** | Refresh Token | `POST /api/v1/auth/refresh-token` | 200 OK | 200 | **PASS** |
| **02. Security** | Branch Manager Access | `GET /api/v1/locations/:assignedBranchId` | 200 OK | 200 | **PASS** |
| **02. Security** | Cross-Branch Rejection | `GET /api/v1/locations/:unassignedFactoryId` | 403 Forbidden | 403 | **PASS** |
| **02. Security** | Owner Global Access | `GET /api/v1/locations` | 200 OK | 200 | **PASS** |
| **03. Procurement** | Suppliers List | `GET /api/v1/suppliers` | 200 OK | 200 | **PASS** |
| **03. Procurement** | Raw Materials List | `GET /api/v1/raw-materials` | 200 OK | 200 | **PASS** |
| **04. Products & BOM**| Products List | `GET /api/v1/products` | 200 OK | 200 | **PASS** |
| **04. Products & BOM**| BOM Formulations | `GET /api/v1/boms` | 200 OK | 200 | **PASS** |
| **05. Inventory** | Stock Balances | `GET /api/v1/inventory` | 200 OK | 200 | **PASS** |
| **05. Inventory** | Stock Summary | `GET /api/v1/inventory/summary` | 200 OK | 200 | **PASS** |
| **05. Inventory** | Inventory Ledger | `GET /api/v1/inventory/ledger` | 200 OK | 200 | **PASS** |
| **06. Production** | Production Plans | `GET /api/v1/production/plans` | 200 OK | 200 | **PASS** |
| **06. Execution** | Execution Batches | `GET /api/v1/execution/batches` | 200 OK | 200 | **PASS** |
| **07. Quality** | Quality Inspections | `GET /api/v1/quality/inspections` | 200 OK | 200 | **PASS** |
| **08. Packaging** | Packaging Configs | `GET /api/v1/packaging/configurations` | 200 OK | 200 | **PASS** |
| **09. Sales** | Customers List | `GET /api/v1/sales/customers` | 200 OK | 200 | **PASS** |
| **09. Sales** | Sales Invoices | `GET /api/v1/sales/invoices` | 200 OK | 200 | **PASS** |
| **09. Sales** | Payment Collections | `GET /api/v1/sales/payments` | 200 OK | 200 | **PASS** |
| **10. Marketing** | Marketing Prospects | `GET /api/v1/marketing/prospects` | 200 OK | 200 | **PASS** |
| **10. Marketing** | Field Visits | `GET /api/v1/marketing/visits` | 200 OK | 200 | **PASS** |
| **11. System** | Dashboard Summary | `GET /api/v1/reports/dashboard` | 200 OK | 200 | **PASS** |
| **11. System** | Document Center | `GET /api/v1/documents` | 200 OK | 200 | **PASS** |
| **11. System** | Notifications | `GET /api/v1/notifications` | 200 OK | 200 | **PASS** |
| **11. System** | WhatsApp Contacts | `GET /api/v1/whatsapp/contacts` | 200 OK | 200 | **PASS** |
| **12. Ledger Math** | Inventory Ledger Sum | Balance == Sum(Ledger Movements) | Exact Match | Exact Match | **PASS** |
| **12. Invoice Math**| Outstanding Balance | Outstanding == Grand Total - Payments | Exact Match | Exact Match | **PASS** |

---

## Technical Remediation Applied in Stage 2

1. **User Schema Virtual Location Population:**
   - *Fix:* Added `UserSchema.virtual('location')` in `backend/src/models/User.js` linking `locationId` to `Location` model.
2. **Inventory Balance Quality Hold Tracking:**
   - *Fix:* Added `qualityHoldQuantity` and `usableQuantity` fields to `InventoryBalanceSchema` in `backend/src/models/Inventory.js` to ensure quality inspections isolate hold stock without stripping properties.
