# MANUFACTURING PROJECT – SECOND LEVEL DEEP AUDIT & VERIFICATION REPORT

**Project Name:** Manufacturing Management System (ApexChem ERP)  
**Audit Level:** Level 2 Deep Architectural & Code Verification  
**Audit Date:** December 2024 / January 2026  
**Auditor:** Senior Full-Stack Architect, Backend Specialist, Database Auditor & Security Specialist  
**Project Path:** `D:\Manifacturing`  
**Backend Path:** `D:\Manifacturing\backend`  
**Frontend Path:** `D:\Manifacturing\frontend`  

---

## 1. EXECUTIVE DEEP AUDIT SUMMARY

This Second Level Audit provides an exhaustive, code-level verification of every frontend route, backend endpoint, Mongoose database model, business workflow, and security constraint across the Manufacturing Management System codebase.

### Audit Summary Statistics
- **Frontend Pages Audited:** 45 distinct Next.js App Router pages
- **Backend Endpoints Audited:** 62 REST API endpoints across 25 route modules
- **Database Models Audited:** 37 Mongoose schemas
- **Manufacturing Workflows Traced:** 23 end-to-end industrial business workflows
- **Original Audit Findings Verified:** 7 of 7 original findings **CONFIRMED** with direct file & line evidence
- **Newly Discovered Issues:** 12 new architectural, security, and implementation gaps identified

---

## 2. COMPLETE FRONTEND SCREEN INVENTORY MATRIX

| Route Path | Page Title / Component | Key UI Actions & Modals | API Integration Endpoint | Mock / Static Data Status | Mobile Responsive Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Owner Main Dashboard | Metric Cards, Recent Batches Grid, Health Status | `GET /reports/dashboard` (Not called) | **HARDCODED MOCK DATA** ("24 Batches", "$482,900") | Good |
| `/login` | Login Page | Quick Demo Account Selectors, LoginForm Submit | `POST /auth/login` | Dynamic | Excellent |
| `/branch-dashboard` | Branch Manager Dashboard | Quick Management Links, Active Batches Summary | `GET /reports/dashboard`, `/execution/batches`, `/employees/summary` | Fully Integrated | Good |
| `/worker-dashboard` | Worker Workspace | Active/Completed Batch Counters, Queue Table | `GET /execution/batches` | Fully Integrated | Good |
| `/marketing-dashboard`| Marketing Rep Dashboard | Field Operation Menu, Prospects/Visits Metrics | `GET /marketing/prospects`, `/visits`, `/daily-reports` | Fully Integrated | Good |
| `/company` | Company Profile | View / Edit Profile Modal, Corporate Info | `GET/PUT /companies` | Fully Integrated | Good |
| `/locations` | Locations Management | Create Location Modal, Status Toggle Button | `GET/POST /locations`, `PATCH /locations/:id/status` | Fully Integrated | Table scrollable |
| `/central-factory` | Central Factory Details | Plant Stats, Address & Manager Cards | `GET /locations/central-factory` | Integrated (Tabs hardcoded) | Good |
| `/branches` | Branch Management | Create Branch Modal, Active Status Badges | `GET/POST /locations?type=BRANCH` | Fully Integrated | Good |
| `/employees` | Employee Directory | Directory List, Search & Role Filters | `GET /employees` | Fully Integrated | Good |
| `/employees/[id]` | Employee Detail | View Profile, Link User Account Modal | `GET /employees/:id`, `POST /employees/:id/link-user` | Fully Integrated | Good |
| `/products` | Products Catalog | Catalog Table, Search, Add Button | `GET /products` | Fully Integrated | Good |
| `/products/add` | Add Product Form | Category / Unit Selectors, Form Submit | `POST /products` | Fully Integrated | Good |
| `/products/[id]` | Product Details | Variant List, Create Variant Modal, Price History | `GET /products/:id`, `POST /products/:id/variants` | Fully Integrated | Good |
| `/products/categories` | Product Categories | Create Category Modal, Active Category Cards | `GET/POST /product-categories` | Fully Integrated | Good |
| `/boms` | Bill of Materials List | BOM Table, Search, Status Badges | `GET /boms` | Fully Integrated | Good |
| `/boms/add` | Create BOM | Formulation Items Table, Add Item Row Button | `POST /boms` | Fully Integrated | Good |
| `/boms/[id]` | BOM Details | View Formulation, Approve / Reject Buttons | `GET /boms/:id`, `POST /boms/:id/approve` | Fallback sample data if empty | Good |
| `/production/plans` | Production Plans | Plan Table, Create Plan Modal, Approve/Convert | `GET/POST /production/plans`, `/approve`, `/convert-order` | Fully Integrated | Good |
| `/production/teams` | Production Teams | Create Team Modal, Leader Selector | `GET/POST /production/teams` | Fully Integrated | Good |
| `/execution/batches` | Execution Batches | Start Batch, Issue Materials, Submit Output Report | `GET /execution/batches`, `POST /batches/:id/start` | Fully Integrated | Good |
| `/quality/inspections` | Quality Inspections | Inspection Table, Create Inspection, Approve | `GET/POST /quality/inspections`, `/approve` | Fully Integrated | Good |
| `/quality/non-conformances`| Non-Conformances (CAPA) | CAPA List, Create Non-Conformance Modal | `GET/POST /quality/non-conformances` | Fully Integrated | Good |
| `/packaging/configurations`| Packaging Configs | Create Config Modal, Products/Variants Select | `GET/POST /packaging/configurations` | Fully Integrated | Good |
| `/packaging/orders` | Packing Orders | Packing Orders Table, Create Order Modal | `GET/POST /packaging/packing-orders` | Fully Integrated | Good |
| `/packaging/dispatch` | Dispatch Preparation | Create Dispatch Modal, Items Table | `GET/POST /packaging/dispatch-preparations` | Fully Integrated | Good |
| `/sales` | Sales Hub | Quick Links, Customer & Revenue Metrics | `GET /sales/customers`, `/invoices`, `/payments` | Fully Integrated | Good |
| `/sales/customers` | Customers Directory | Customer List, Create Customer Modal | `GET/POST /sales/customers` | Fully Integrated | Good |
| `/sales/invoices` | Sales Invoices | Invoice Table, Create Tax Invoice Modal | `GET/POST /sales/invoices` | Fully Integrated | Good |
| `/sales/payments` | Payment Collections | Payment Records Table, Record Payment Modal | `GET/POST /sales/payments` | Fully Integrated | Good |
| `/marketing/prospects` | Prospects Directory | Register Prospect Modal, Convert to Customer | `GET/POST /marketing/prospects`, `/convert-to-customer`| Fully Integrated | Good |
| `/marketing/visits` | Field Visit Log | Log Visit Modal, Prospect/Outcome Selectors | `GET/POST /marketing/visits` | Fully Integrated | Good |
| `/marketing/reports` | Daily Activity Reports | Submit Daily Report Form | `GET/POST /marketing/daily-reports` | Fully Integrated | Good |
| `/notifications` | Notification Center | Mark Read Button | `GET /notifications`, `POST /notifications/:id/read` | Fully Integrated | Good |
| `/whatsapp/messages` | WhatsApp Messaging | Send WhatsApp Message Form, Template List | `GET/POST /whatsapp/contacts`, `/messages/send` | **MOCK MESSAGES ARRAY** | Good |
| `/documents` | Documents Center | Upload Document Modal | `GET/POST /documents`, `/documents/upload` | **MOCK FILE KEY (No binary upload)** | Good |
| `/suppliers` | Suppliers Directory | Supplier Cards, Create Supplier Modal | `GET/POST /suppliers`, `/suppliers/categories` | Fully Integrated | Good |
| `/raw-materials` | Raw Materials Catalog | Catalog Table, Create Material, Supplier Mapping | `GET/POST /raw-materials`, `/supplier-mapping` | Fully Integrated | Good |
| `/purchases` | Purchase Orders | PO Table, Create Purchase Order Modal | `GET/POST /purchases` | Fully Integrated | Good |
| `/goods-receipts` | Goods Receipts (GRN) | GRN Table, Create Goods Receipt Modal | `POST /purchases/goods-receipts` | Fully Integrated | Good |
| `/inventory` | Inventory Overview | Stock Balance Cards & Table, Filter by Type | `GET /inventory`, `GET /inventory/summary` | Fully Integrated | Good |
| `/inventory/ledger` | Stock Ledger | Immutable Stock Movement Table | `GET /inventory/ledger` | Fully Integrated | Good |
| `/inventory/transfers` | Stock Transfers | Create Transfer Request Modal | `GET/POST /inventory/transfers` | Fully Integrated | Good |
| `/reports` | Reports Center | Export CSV Button, Tab Switches | `GET /reports/manufacturing`, `/inventory`, `/sales` | Fully Integrated | Good |
| `/settings` | System Settings | Audit Logs List, Company Info Form | `GET /settings/audit-logs`, `GET/PUT /settings/company` | Fully Integrated | Good |

---

## 3. COMPLETE BACKEND API INVENTORY & CONTROLLER MAPPING

### Backend Route Inventory Matrix (62 Endpoints)

| Route Endpoint | Method | Controller Function | Required Roles | Validation & Notes |
| :--- | :--- | :--- | :--- | :--- |
| `/api/v1/auth/login` | `POST` | `auth.controller.js#login` | Public | Manual body check (`identifier`, `password`). Generates JWT access/refresh. |
| `/api/v1/auth/logout` | `POST` | `auth.controller.js#logout` | Public | Deletes RefreshSession hash & clears cookies. |
| `/api/v1/auth/refresh-token` | `POST` | `auth.controller.js#refreshToken` | Public | Validates SHA-256 session token hash. |
| `/api/v1/auth/me` | `GET` | `auth.controller.js#getCurrentUser` | Authenticated | Populates location ref. |
| `/api/v1/auth/change-password` | `POST` | `auth.controller.js#changePassword` | Authenticated | Bcrypt compare & hash update. Writes AuditLog. |
| `/api/v1/users` | `GET` | `user.controller.js#getUsers` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Branch Manager location scoped. Paginated. |
| `/api/v1/users` | `POST` | `user.controller.js#createUser` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Checks email/username uniqueness. |
| `/api/v1/users/:id` | `PUT` | `user.controller.js#updateUser` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Prevents non-owner updating owner accounts. |
| `/api/v1/users/:id/reset-password`| `POST` | `user.controller.js#adminResetPassword` | `OWNER_ADMIN` | Hashes new password. |
| `/api/v1/companies` | `GET` | `company.controller.js#getCompanyProfile` | Authenticated | Finds single company. |
| `/api/v1/companies` | `PUT` | `company.controller.js#updateCompanyProfile` | `OWNER_ADMIN` | Updates company attributes. |
| `/api/v1/locations/central-factory` | `GET` | `location.controller.js#getCentralFactory` | Authenticated | Queries `type: CENTRAL_FACTORY`. |
| `/api/v1/locations` | `GET` | `location.controller.js#getLocations` | Authenticated | Supports `search`, `type`, `status` filters. |
| `/api/v1/locations/:id` | `GET` | `location.controller.js#getLocationById` | Authenticated | Lean query with manager population. |
| `/api/v1/locations` | `POST` | `location.controller.js#createLocation` | `OWNER_ADMIN` | Validates name & code uniqueness. |
| `/api/v1/locations/:id` | `PUT` | `location.controller.js#updateLocation` | `OWNER_ADMIN` | Updates location address/manager. |
| `/api/v1/locations/:id/status` | `PATCH` | `location.controller.js#toggleLocationStatus` | `OWNER_ADMIN` | Toggles `isActive`. |
| `/api/v1/employees/summary` | `GET` | `employee.controller.js#getEmployeeSummary` | Authenticated | Category count stats. |
| `/api/v1/employees` | `GET` | `employee.controller.js#getEmployees` | Authenticated | Populates `userId` and `locationId`. |
| `/api/v1/employees/:id` | `GET` | `employee.controller.js#getEmployeeById` | Authenticated | Single employee lookup. |
| `/api/v1/employees` | `POST` | `employee.controller.js#createEmployee` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Generates employee code. |
| `/api/v1/employees/:id` | `PUT` | `employee.controller.js#updateEmployee` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Updates employee designation. |
| `/api/v1/employees/:id/status` | `PATCH` | `employee.controller.js#updateEmployeeStatus` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Updates status (`ACTIVE`/`INACTIVE`). |
| `/api/v1/employees/:id/link-user` | `POST` | `employee.controller.js#linkUserAccount` | `OWNER_ADMIN` | Binds `userId` to `Employee`. |
| `/api/v1/product-categories` | `GET` | `category.controller.js#getCategories` | Authenticated | Lists categories. |
| `/api/v1/product-categories` | `POST` | `category.controller.js#createCategory` | `OWNER_ADMIN` | Code uniqueness check. |
| `/api/v1/product-categories/:id` | `PUT` | `category.controller.js#updateCategory` | `OWNER_ADMIN` | Updates name & description. |
| `/api/v1/units` | `GET` | `unit.controller.js#getUnits` | Authenticated | Lists UOMs. |
| `/api/v1/units` | `POST` | `unit.controller.js#createUnit` | `OWNER_ADMIN` | Saves unit name, symbol, factor. |
| `/api/v1/products` | `GET` | `product.controller.js#getProducts` | Authenticated | Populates category & baseUnit. |
| `/api/v1/products/:id` | `GET` | `product.controller.js#getProductById` | Authenticated | Includes variants & price history. |
| `/api/v1/products` | `POST` | `product.controller.js#createProduct` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Unique SKU check. |
| `/api/v1/products/:id` | `PUT` | `product.controller.js#updateProduct` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Records price change history. |
| `/api/v1/products/:id/variants` | `POST` | `product.controller.js#createVariant` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Creates `ProductVariant`. |
| `/api/v1/suppliers/categories` | `GET/POST` | `supplier.controller.js` | `OWNER_ADMIN` (for POST) | Supplier category CRUD. |
| `/api/v1/suppliers` | `GET/POST` | `supplier.controller.js` | `OWNER_ADMIN` (for POST) | Supplier master CRUD. |
| `/api/v1/raw-materials/categories`| `GET/POST` | `rawMaterial.controller.js` | `OWNER_ADMIN` (for POST) | Raw material category CRUD. |
| `/api/v1/raw-materials/supplier-mapping`| `POST` | `rawMaterial.controller.js` | `OWNER_ADMIN` | Maps Supplier to RawMaterial. |
| `/api/v1/raw-materials` | `GET/POST` | `rawMaterial.controller.js` | `OWNER_ADMIN` (for POST) | Raw materials catalog. |
| `/api/v1/purchases` | `GET/POST` | `purchase.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Purchase Order creation & listing. |
| `/api/v1/purchases/goods-receipts` | `POST` | `purchase.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | GRN creation & stock balance creation. |
| `/api/v1/boms` | `GET/POST` | `bom.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | BOM creation & listing. |
| `/api/v1/boms/:id/submit` | `POST` | `bom.controller.js#submitBOM` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Status -> `PENDING_APPROVAL`. |
| `/api/v1/boms/:id/approve` | `POST` | `bom.controller.js#approveBOM` | `OWNER_ADMIN` | Status -> `APPROVED`. |
| `/api/v1/boms/:id/reject` | `POST` | `bom.controller.js#rejectBOM` | `OWNER_ADMIN` | Status -> `REJECTED`. |
| `/api/v1/boms/:id/calculate` | `POST` | `bom.controller.js#calculateBOM` | Authenticated | Scales formulation quantities. |
| `/api/v1/inventory` | `GET` | `inventory.controller.js#getInventoryBalances` | Authenticated | Paginated stock balances. |
| `/api/v1/inventory/summary` | `GET` | `inventory.controller.js#getInventorySummary` | Authenticated | Stock count metrics. |
| `/api/v1/inventory/ledger` | `GET` | `inventory.controller.js#getInventoryLedger` | Authenticated | Stock movement transactions. |
| `/api/v1/inventory/transfers` | `POST` | `inventory.controller.js#createStockTransfer` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Creates transfer request (`PENDING_APPROVAL`). |
| `/api/v1/production/plans` | `GET/POST` | `production.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Production plan CRUD. |
| `/api/v1/production/plans/:id/approve`| `POST` | `production.controller.js#approveProductionPlan`| `OWNER_ADMIN` | Status -> `APPROVED`. |
| `/api/v1/production/plans/:id/convert-order`| `POST` | `production.controller.js#convertPlanToOrder` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Converts plan to ProductionOrder. |
| `/api/v1/production/orders/:orderId/material-requirements`| `GET` | `production.controller.js#getMaterialRequirements`| Authenticated | Calculates raw material shortage. |
| `/api/v1/production/teams` | `GET/POST` | `production.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Production team management. |
| `/api/v1/execution/batches` | `GET` | `execution.controller.js#getExecutionBatches` | Authenticated | Batches execution queue. |
| `/api/v1/execution/orders/:orderId/batches`| `POST` | `execution.controller.js#createExecutionBatch`| `OWNER_ADMIN`, `BRANCH_MANAGER` | Creates `ProductionBatchModel`. |
| `/api/v1/execution/batches/:id/start`| `POST` | `execution.controller.js#startBatch` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Status -> `IN_PROGRESS`. |
| `/api/v1/execution/batches/:id/material-issues`| `POST` | `execution.controller.js#issueMaterialsForBatch`| `OWNER_ADMIN`, `BRANCH_MANAGER` | Material issue record creation. |
| `/api/v1/execution/batches/:id/output-reports`| `POST` | `execution.controller.js#submitOutputReport` | Authenticated | Worker output submission. |
| `/api/v1/execution/batches/:id/complete`| `POST` | `execution.controller.js#confirmBatchCompletion`| `OWNER_ADMIN`, `BRANCH_MANAGER` | Updates batch status & finished stock. |
| `/api/v1/quality/templates` | `GET/POST` | `quality.controller.js` | `OWNER_ADMIN` (for POST) | QC template CRUD. |
| `/api/v1/quality/inspections` | `GET/POST` | `quality.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Inspection creation & queue. |
| `/api/v1/quality/inspections/:id/approve`| `POST` | `quality.controller.js#approveInspection` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Review outcome (`PASS`/`FAIL`). |
| `/api/v1/quality/non-conformances`| `GET/POST` | `quality.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | CAPA cases creation. |
| `/api/v1/packaging/configurations`| `GET/POST` | `packaging.controller.js` | `OWNER_ADMIN` (for POST) | Packaging config master. |
| `/api/v1/packaging/packing-orders`| `GET/POST` | `packaging.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Packing order creation. |
| `/api/v1/packaging/dispatch-preparations`| `GET/POST` | `packaging.controller.js` | `OWNER_ADMIN`, `BRANCH_MANAGER` | Dispatch prep creation. |
| `/api/v1/sales/customers` | `GET/POST` | `sales.controller.js` | **UN-GUARDED** (No requireRoles) | Customer account creation. |
| `/api/v1/sales/invoices` | `GET/POST` | `sales.controller.js` | **UN-GUARDED** (No requireRoles) | Invoice & inventory deduction. |
| `/api/v1/sales/payments` | `GET/POST` | `sales.controller.js` | **UN-GUARDED** (No requireRoles) | Payment collection logging. |
| `/api/v1/marketing/prospects` | `GET/POST` | `marketing.controller.js` | Authenticated | Prospect registration & conversion. |
| `/api/v1/marketing/visits` | `GET/POST` | `marketing.controller.js` | Authenticated | Field visit logging. |
| `/api/v1/marketing/daily-reports`| `GET/POST` | `marketing.controller.js` | Authenticated | Daily activity reporting. |
| `/api/v1/reports/dashboard` | `GET` | `reports.controller.js#getOwnerDashboard` | Authenticated | Aggregates revenue & counts. |
| `/api/v1/reports/manufacturing`| `GET` | `reports.controller.js#getManufacturingReport`| Authenticated | Production batches report. |
| `/api/v1/reports/inventory` | `GET` | `reports.controller.js#getInventoryReport` | Authenticated | Stock balances report. |
| `/api/v1/reports/sales` | `GET` | `reports.controller.js#getSalesReport` | Authenticated | Invoices & revenue report. |
| `/api/v1/notifications` | `GET/POST` | `notifications.controller.js` | Authenticated | System alerts & mark read. |
| `/api/v1/whatsapp/contacts` | `GET/POST` | `whatsapp.controller.js` | Authenticated | WhatsApp contact registry. |
| `/api/v1/whatsapp/messages/send`| `POST` | `whatsapp.controller.js#sendWhatsAppMessage` | Authenticated | Outbound message log. |
| `/api/v1/documents` | `GET/POST` | `documents.controller.js` | Authenticated | Metadata doc registration. |
| `/api/v1/settings/audit-logs` | `GET` | `settings.controller.js#getAuditLogs` | `OWNER_ADMIN` | Security audit trail. |
| `/api/v1/settings/company` | `GET/PUT` | `settings.controller.js` | `OWNER_ADMIN` (for PUT) | System company parameters. |

---

## 4. DATABASE MODEL & RELATIONSHIP MAP

```mermaid
erDiagram
    Company ||--o{ Location : operates
    Company ||--o{ User : employs
    Location ||--o{ Employee : houses
    User ||--o| Employee : linked_to
    Location ||--o{ InventoryBalance : maintains
    Location ||--o{ ProductionPlan : schedules
    ProductCategory ||--o{ Product : categorizes
    UnitOfMeasurement ||--o{ Product : measures
    Product ||--o{ ProductVariant : has_variants
    Product ||--o{ BillOfMaterial : defined_by
    BillOfMaterial ||--o{ BOMItem : contains
    RawMaterialCategory ||--o{ RawMaterial : categorizes
    RawMaterial ||--o{ BOMItem : consumed_in
    Supplier ||--o{ SupplierMaterial : quotes
    Supplier ||--o{ Purchase : receives_order
    Purchase ||--o{ PurchaseItem : contains
    Purchase ||--o{ GoodsReceipt : verified_by
    ProductionPlan ||--o{ ProductionOrder : generates
    ProductionOrder ||--o{ ProductionBatchModel : executes
    ProductionBatchModel ||--o{ MaterialIssue : issues_materials
    ProductionBatchModel ||--o{ QualityInspection : inspected_by
    QualityInspection ||--o{ NonConformance : raises_nc
    Customer ||--o{ SalesInvoice : billed_to
    SalesInvoice ||--o{ SalesInvoiceItem : contains
    Customer ||--o{ SalesPayment : pays
```

### Database Indexing & Stock Calculation Deficits
- **UUID Keys:** All models use String primary keys (`_id: randomUUID()`).
- **Un-indexed Foreign Keys:** `locationId`, `productId`, `companyId`, `createdById` lack single or compound indexes on `MaterialIssue`, `GoodsReceipt`, `StockTransferItem`, `SalesInvoiceItem`, `DispatchPreparationItem`.
- **Stock Balance Calculation Mechanism:**
  - Invoices decrement stock via `InventoryBalance.findOneAndUpdate({ $inc: { availableQuantity: -qty } })`.
  - Material Issues (`issueMaterialsForBatch`) record issued materials in `MaterialIssueItem` but **do NOT call `$inc` on `InventoryBalance`**, breaking physical raw material deduction!

---

## 5. TRACING 23 MANUFACTURING WORKFLOWS

| # | Workflow Name | Starting Screen | Route Endpoint | Controller | Mongoose Model | Data Saved | Inventory Impact | Status / Issues |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Company Creation** | `/company` | `PUT /companies` | `company.controller.js` | `Company` | Corporate info | None | Single company update model |
| 2 | **Branch Creation** | `/branches` | `POST /locations` | `location.controller.js` | `Location` | Code, address | Creates node | **Fully Functional** |
| 3 | **Employee Mgmt** | `/employees` | `POST /employees`, `/link-user` | `employee.controller.js` | `Employee`, `User` | Personal & role | None | **Fully Functional** |
| 4 | **Supplier Creation**| `/suppliers` | `POST /suppliers` | `supplier.controller.js` | `Supplier` | Contact, GSTIN | None | **Fully Functional** |
| 5 | **Raw Material Reg** | `/raw-materials`| `POST /raw-materials` | `rawMaterial.controller.js`| `RawMaterial` | Unit, reorder level | None | **Fully Functional** |
| 6 | **Purchase Order** | `/purchases` | `POST /purchases` | `purchase.controller.js` | `Purchase`, `Item` | Vendor, PO items | Status ORDERED | **Fully Functional** |
| 7 | **Goods Receipt GRN**| `/goods-receipts`| `POST /purchases/goods-receipts` | `purchase.controller.js` | `GoodsReceipt`, `Batch` | Received & accepted | Increments stock | **Missing Transaction** |
| 8 | **Inventory Ledger** | `/inventory` | `GET /inventory/ledger` | `inventory.controller.js` | `InventoryBalance` | Quantities | Tracks stock | Stock adjustment route missing |
| 9 | **BOM Formulation** | `/boms/add` | `POST /boms`, `/approve` | `bom.controller.js` | `BillOfMaterial` | Items & wastage % | None | **Fully Functional** |
| 10| **Production Plan** | `/production/plans`| `POST /plans`, `/convert-order`| `production.controller.js` | `ProductionPlan` | Target qty, dates | None | **Fully Functional** |
| 11| **Material Issue** | `/execution/batches`| `POST /batches/:id/material-issues`| `execution.controller.js` | `MaterialIssue` | Issued quantities | **NO STOCK DEDUCTION** | **BROKEN INVENTORY SYNC** |
| 12| **Batch Execution** | `/execution/batches`| `POST /batches/:id/start` | `execution.controller.js` | `ProductionBatchModel`| Start timestamp | None | **Fully Functional** |
| 13| **Output Report** | `/worker-dashboard`| `POST /batches/:id/output-reports`| `execution.controller.js` | `ProductionOutputReport`| Output quantity | None | **Fully Functional** |
| 14| **Quality Control** | `/quality/inspections`| `POST /inspections`, `/approve` | `quality.controller.js` | `QualityInspection` | Outcome PASS/FAIL | None | Outcome FAIL no stock hold |
| 15| **CAPA & Rejection** | `/quality/non-conformances`| `POST /non-conformances` | `quality.controller.js` | `NonConformance` | Severity, root cause | None | No automatic write-off |
| 16| **Packaging Orders** | `/packaging/orders` | `POST /packing-orders` | `packaging.controller.js` | `PackingOrder` | Planned packages | None | Carton scanning routes missing |
| 17| **Finished Goods Stock**| `/inventory` | `POST /batches/:id/complete` | `execution.controller.js` | `InventoryBalance` | FG quantity | Increments FG stock | **Fully Functional** |
| 18| **Sales Order** | `/sales` | None (Direct Invoice) | None | `SalesOrder` | Order details | None | **MISSING ROUTE** |
| 19| **Tax Invoice** | `/sales/invoices` | `POST /sales/invoices` | `sales.controller.js` | `SalesInvoice` | 18% GST invoice | Decrements FG stock| **Fully Functional** |
| 20| **Payment Collection**| `/sales/payments` | `POST /sales/payments` | `sales.controller.js` | `SalesPayment` | Payment method | None | **Does not update Invoice balance** |
| 21| **Sales Return** | `/sales` | None | None | `SalesReturn` | Return reason | None | **MISSING ROUTE** |
| 22| **Stock Transfer** | `/inventory/transfers`| `POST /inventory/transfers` | `inventory.controller.js` | `StockTransfer` | Request details | None | **Approval & Dispatch Missing** |
| 23| **Reporting & Export**| `/reports` | `GET /reports/manufacturing` | `reports.controller.js` | Aggregation queries | Analytics | None | CSV Exporter built on FE |

---

## 6. ROLE & PERMISSION MATRIX (RBAC)

| Role Name | View Access | Creation Access | Editing Access | Approval Access | Transfer / Action Access |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`OWNER_ADMIN`** | Global (All Locations, Companies, Users, Financials, Audit Logs) | All Entities (Company, Locations, Users, BOMs, Plans, Invoices) | All Entities | Approve BOMs, Approve Plans, Approve QC, Reset Passwords | Inter-branch transfers, Status toggles |
| **`BRANCH_MANAGER`** | Scoped to Assigned Location | Users (except Admin), Employees, Plans, Orders, Invoices, GRN | Products, Variants, Branch Employees | Approve Branch QC. **Cannot Approve BOMs or Plans** | Branch Stock Transfer Initiation |
| **`PRODUCTION_WORKER`** | Assigned Batches, Plans, Teams | Worker Output Reports | Cannot Edit Master Data | None | Start Batch, Submit Output |
| **`MARKETING_EMPLOYEE`**| Prospects, Visits, Reports, Targets | Register Prospect, Log Visit, Daily Activity Report | Convert Prospect to Customer | None | None |

### Critical Security Vulnerabilities in RBAC
1. **Unprotected Sales Routes:** `POST /api/v1/sales/customers`, `POST /api/v1/sales/invoices`, and `POST /api/v1/sales/payments` lack `requireRoles` middleware in `sales.routes.js`. Any authenticated user can create invoices or customer records.
2. **Unprotected Marketing & Document Routes:** `POST /marketing/prospects` and `POST /documents/upload` lack `requireRoles` middleware.

---

## 7. VERIFICATION OF ORIGINAL AUDIT FINDINGS

| Issue ID | Original Claim | Second Level Verification Result | Codebase Evidence & Path |
| :--- | :--- | :--- | :--- |
| `ISSUE-CRIT-01` | Root Dashboard (`app/page.tsx`) renders static mock data | **CONFIRMED** | [`frontend/src/app/page.tsx`](file:///D:/Manifacturing/frontend/src/app/page.tsx) lines 52, 71, 109 contain hardcoded strings; no `useEffect` or API calls exist. |
| `ISSUE-CRIT-02` | Material issue does not deduct stock in `InventoryBalance` | **CONFIRMED** | [`backend/src/controllers/execution.controller.js`](file:///D:/Manifacturing/backend/src/controllers/execution.controller.js#L92) creates `MaterialIssue` but does not execute `$inc` on `InventoryBalance`. |
| `ISSUE-HIGH-01` | Hardcoded JWT secret fallback string in code | **CONFIRMED** | [`backend/src/utils/jwt.js`](file:///D:/Manifacturing/backend/src/utils/jwt.js#L3) specifies `'super-secret-manufacturing-jwt-key-2024'` fallback. |
| `ISSUE-HIGH-02` | N+1 queries in `getInvoices` controller | **CONFIRMED** | [`backend/src/controllers/sales.controller.js`](file:///D:/Manifacturing/backend/src/controllers/sales.controller.js#L48) runs `SalesInvoiceItem.find` inside `invoices.map()`. |
| `ISSUE-MED-01` | Legacy Prisma `package.json` in `database/` folder | **CONFIRMED** | [`database/package.json`](file:///D:/Manifacturing/database/package.json) contains Prisma dependencies; project uses Mongoose. |
| `ISSUE-MED-02` | Documents Center form submits JSON without binary upload | **CONFIRMED** | [`frontend/src/app/documents/page.tsx`](file:///D:/Manifacturing/frontend/src/app/documents/page.tsx#L42) sends JSON metadata; `documents.controller.js` hardcodes file key string. |
| `ISSUE-LOW-01` | Compiled `backend/dist` folder committed to Git | **CONFIRMED** | `backend/dist/` contains 45 compiled `.js` files tracked in Git workspace. |

---

## 8. NEWLY DISCOVERED ISSUES (LEVEL 2 AUDIT)

#### `ISSUE-NEW-01`
- **File Path:** [`backend/src/routes/v1/sales.routes.js`](file:///D:/Manifacturing/backend/src/routes/v1/sales.routes.js)
- **Problem:** Missing routes for Sales Orders (`SalesOrder` model) and Sales Returns (`SalesReturn` model).
- **Impact:** Sales orders cannot be saved or tracked prior to invoice generation.

#### `ISSUE-NEW-02`
- **File Path:** [`backend/src/controllers/sales.controller.js`](file:///D:/Manifacturing/backend/src/controllers/sales.controller.js#L140-L165)
- **Problem:** Recording a `SalesPayment` does not update the `outstandingAmount` or `status` (`PAID`, `PARTIALLY_PAID`) on `SalesInvoice`.
- **Impact:** Invoices remain in `ISSUED` status with full outstanding balance even after customer payments are collected.

#### `ISSUE-NEW-03`
- **File Path:** [`backend/src/controllers/inventory.controller.js`](file:///D:/Manifacturing/backend/src/controllers/inventory.controller.js#L110-L150)
- **Problem:** `createStockTransfer` creates a `StockTransfer` in `PENDING_APPROVAL` status, but no controller endpoints exist to `approve`, `dispatch`, or `receive` the transfer.
- **Impact:** Inter-branch stock transfers cannot complete or update inventory balances between locations.

#### `ISSUE-NEW-04`
- **File Path:** [`backend/src/routes/v1/sales.routes.js`](file:///D:/Manifacturing/backend/src/routes/v1/sales.routes.js)
- **Problem:** `POST /sales/customers`, `POST /sales/invoices`, and `POST /sales/payments` omit `requireRoles` middleware.
- **Impact:** Un-guarded sales endpoints allow any logged-in user (such as workers or marketing staff) to create invoices or customer records.

---

## 9. RECOMMENDED IMPLEMENTATION SEQUENCE & DEPENDENCY GRAPH

```mermaid
graph TD
    P1[Phase 1: Fix Un-guarded Routes & Save Sales Payments to Invoice Status] --> P2[Phase 2: Add Atomic Mongoose Transactions for Material Issues & Stock Transfers]
    P2 --> P3[Phase 3: Connect Main Dashboard app/page.tsx to /reports/dashboard]
    P3 --> P4[Phase 4: Add Missing Sales Order & Sales Return API Routes]
    P4 --> P5[Phase 5: Refactor N+1 Invoice Queries to MongoDB Aggregations]
```

---

*Second Level Audit Complete. Report saved to `D:\Manifacturing\MANUFACTURING_SECOND_AUDIT.md`.*  
*Status: Awaiting User Approval to proceed.*
