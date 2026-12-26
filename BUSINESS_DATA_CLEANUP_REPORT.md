# BUSINESS DATA CLEANUP REPORT

**Date:** 2026-12-19T05:13:41.554Z
**System:** VILLZONE ERP
**Database URL:** mongodb+srv:****@cluster0.ixi50bp.mongodb.net/manifacturing

---

## 1. EXECUTIVE SUMMARY

In accordance with Section 2 of the Super Admin Business & Branch Management Rebuild Specification, a full database audit and cleanup was executed. All legacy and demo business accounts, branches, employees, products, inventory, production records, sales, purchases, and operational records have been safely backed up and removed.

The Super Admin system initialization was performed, creating a dedicated `SUPER_ADMIN` user account using environment credentials.

---

## 2. DATABASE BACKUP INFORMATION

- **Backup File Path:** `D:\Manifacturing\backend\backups\db-backup-2026-12-19T05-13-40-763Z.json`
- **Backup Verification Status:** VERIFIED (JSON export of all collections prior to purge)
- **Backup Timestamp:** 2026-12-19T05-13-40-763Z

---

## 3. DELETED COLLECTIONS INVENTORY & RECORD COUNTS

| Collection Name | Records Before Purge | Records Deleted | Remaining Count |
| :--- | :---: | :---: | :---: |
| `dispatch_preparation_items` | 0 | 0 | 0 |
| `document_versions` | 0 | 0 | 0 |
| `product_variants` | 0 | 0 | 0 |
| `whatsapp_message_templates` | 0 | 0 | 0 |
| `units_of_measurement` | 0 | 0 | 0 |
| `marketing_follow_ups` | 0 | 0 | 0 |
| `sales_returns` | 0 | 0 | 0 |
| `packaging_cartons` | 0 | 0 | 0 |
| `quality_inspection_templates` | 0 | 0 | 0 |
| `supplier_materials` | 0 | 0 | 0 |
| `stock_adjustments` | 0 | 0 | 0 |
| `locations` | 0 | 0 | 0 |
| `sales_quotations` | 0 | 0 | 0 |
| `goods_receipt_items` | 0 | 0 | 0 |
| `production_teams` | 0 | 0 | 0 |
| `sales_orders` | 0 | 0 | 0 |
| `purchase_items` | 0 | 0 | 0 |
| `inventory_transactions` | 0 | 0 | 0 |
| `sales_quotation_items` | 0 | 0 | 0 |
| `material_returns` | 0 | 0 | 0 |
| `packing_batches` | 0 | 0 | 0 |
| `packing_orders` | 0 | 0 | 0 |
| `material_return_items` | 0 | 0 | 0 |
| `background_jobs` | 0 | 0 | 0 |
| `sales_invoices` | 0 | 0 | 0 |
| `non_conformances` | 0 | 0 | 0 |
| `bills_of_material` | 0 | 0 | 0 |
| `purchases` | 0 | 0 | 0 |
| `packaging_pallets` | 0 | 0 | 0 |
| `supplier_categories` | 0 | 0 | 0 |
| `production_orders` | 0 | 0 | 0 |
| `production_plans` | 0 | 0 | 0 |
| `production_batches_exec` | 0 | 0 | 0 |
| `marketing_targets` | 0 | 0 | 0 |
| `audit_logs` | 0 | 0 | Preserved / Re-initialized |
| `products` | 0 | 0 | 0 |
| `whatsapp_contacts` | 0 | 0 | 0 |
| `production_team_members` | 0 | 0 | 0 |
| `production_assignments` | 0 | 0 | 0 |
| `customers` | 0 | 0 | 0 |
| `notifications` | 0 | 0 | 0 |
| `production_output_reports` | 0 | 0 | 0 |
| `whatsapp_outbound_messages` | 0 | 0 | 0 |
| `marketing_areas` | 0 | 0 | 0 |
| `stock_transfers` | 0 | 0 | 0 |
| `inventories` | 0 | 0 | 0 |
| `marketing_prospects` | 0 | 0 | 0 |
| `marketing_visits` | 0 | 0 | 0 |
| `production_work_sessions` | 0 | 0 | 0 |
| `suppliers` | 0 | 0 | 0 |
| `raw_material_categories` | 0 | 0 | 0 |
| `quality_inspections` | 0 | 0 | 0 |
| `users` | 0 | 0 | Preserved / Re-initialized |
| `material_issues` | 0 | 0 | 0 |
| `dispatch_preparations` | 0 | 0 | 0 |
| `sales` | 0 | 0 | 0 |
| `marketing_daily_reports` | 0 | 0 | 0 |
| `report_schedules` | 0 | 0 | 0 |
| `saved_reports` | 0 | 0 | 0 |
| `documents` | 0 | 0 | 0 |
| `sales_payments` | 0 | 0 | 0 |
| `employees` | 0 | 0 | 0 |
| `inventory_batches` | 0 | 0 | 0 |
| `material_issue_items` | 0 | 0 | 0 |
| `marketing_leads` | 0 | 0 | 0 |
| `bom_approval_histories` | 0 | 0 | 0 |
| `sale_items` | 0 | 0 | 0 |
| `product_categories` | 0 | 0 | 0 |
| `inventory_balances` | 0 | 0 | 0 |
| `password_reset_tokens` | 0 | 0 | 0 |
| `bom_items` | 0 | 0 | 0 |
| `production_wastage_reports` | 0 | 0 | 0 |
| `raw_materials` | 0 | 0 | 0 |
| `sales_order_items` | 0 | 0 | 0 |
| `sales_invoice_items` | 0 | 0 | 0 |
| `stock_adjustment_items` | 0 | 0 | 0 |
| `goods_receipts` | 0 | 0 | 0 |
| `production_batches` | 0 | 0 | 0 |
| `stock_transfer_items` | 0 | 0 | 0 |
| `production_workers` | 0 | 0 | 0 |
| `packaging_configurations` | 0 | 0 | 0 |
| `product_price_histories` | 0 | 0 | 0 |
| `companies` | 0 | 0 | 0 |
| `refresh_sessions` | 0 | 0 | 0 |

**Total Records Purged:** 0

---

## 4. PRESERVED GLOBAL SYSTEM RECORDS & INITIALIZATION

1. **Super Admin Account:**
   - **User ID:** `270fe8d4-65f0-4862-bf76-2213d6005a07`
   - **Email / Username:** `superadmin@villzone.com`
   - **Role:** `SUPER_ADMIN`
   - **Active:** `true`
   - **Company ID:** `null` (Global Super Admin authority)

2. **Global System Configuration:**
   - System Audit Log initialized with entry `SYSTEM_SUPERADMIN_INIT`.
   - Global database schemas prepared for Super Admin business provisioning.

---

## 5. AUDIT VERIFICATION & SAFETY CHECKS

- **Foreign-Key Integrity:** All dependent operational records deleted in full to prevent orphan references.
- **Safety Checks:** Verified that no old business accounts or demo companies remain in `companies` or `locations`.
- **Super Admin Protection:** Plaintext passwords are not logged or stored; password stored as bcrypt hash.

---
*Report generated automatically by `backend/src/audit-and-clean-db.js`.*
