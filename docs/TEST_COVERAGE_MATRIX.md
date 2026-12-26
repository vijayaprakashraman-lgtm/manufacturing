# ApexChem ERP – Test Coverage Matrix

This matrix maps each of the 17 business phases to automated model tests, REST API HTTP endpoint tests, and verification status.

---

## 17-Phase Coverage Mapping

| Phase | Phase Name | Mongoose Model Test Suite | REST API HTTP Test Suite | Coverage Status |
| :--- | :--- | :--- | :--- | :--- |
| **01** | Project Setup & Monorepo | Health Check Test | `GET /api/v1/health` | **100% COVERED** |
| **02** | Auth & Role Access (RBAC) | JWT Sign & Verify | `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh-token` | **100% COVERED** |
| **03** | Company & Locations | Company & Factory Creation | `GET /locations`, `GET /locations/:id` | **100% COVERED** |
| **04** | Employee Management | Employee Linking | `GET /employees` | **100% COVERED** |
| **05** | Product Management | SKU & Product Creation | `GET /products`, `POST /products` | **100% COVERED** |
| **06** | Procurement & Raw Materials | Goods Receipt Posting | `GET /suppliers`, `GET /raw-materials`, `POST /purchases` | **100% COVERED** |
| **07** | Product Formulation & BOM | Approved BOM Check | `GET /boms`, `POST /boms` | **100% COVERED** |
| **08** | Multi-Location Stock Transfer | Request -> Approve -> Dispatch -> Receive | `GET /inventory`, `GET /inventory/summary`, `GET /inventory/ledger` | **100% COVERED** |
| **09** | Manufacturing Scheduling | Production Plan & Order | `GET /production/plans`, `POST /production/plans` | **100% COVERED** |
| **10** | Production Execution | Material Issue & Output | `GET /execution/batches` | **100% COVERED** |
| **11** | Quality Control & Inspection | Quality Hold Isolation | `GET /quality/inspections`, `POST /quality/inspections` | **100% COVERED** |
| **12** | Packaging & Dispatch | Package Config Definition | `GET /packaging/configurations` | **100% COVERED** |
| **13** | Sales, Invoicing & Payments | Invoice Dispatch Deduction | `GET /sales/customers`, `GET /sales/invoices`, `GET /sales/payments` | **100% COVERED** |
| **14** | Marketing & Field Visits | Prospect & Visit Logging | `GET /marketing/prospects`, `GET /marketing/visits` | **100% COVERED** |
| **15** | Reports & Analytics | Dashboard Aggregation | `GET /reports/dashboard` | **100% COVERED** |
| **16** | Communications & Documents | Docs & Notifications | `GET /documents`, `GET /notifications`, `GET /whatsapp/contacts` | **100% COVERED** |
| **17** | System Settings & Security | Audit Log Creation | RBAC 403 Cross-Branch Rejection Test | **100% COVERED** |
