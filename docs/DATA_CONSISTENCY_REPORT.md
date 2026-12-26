# ApexChem ERP – Data Consistency & Ledger Reconciliation Report

**Date:** December 2026  
**Reconciliation Runner:** `backend/tests/stage2-api-reliability.runner.js`  
**Database:** MongoDB Atlas (`cluster0.ixi50bp.mongodb.net`)  
**Status:** **RECONCILED & VERIFIED**

---

## 1. Inventory Balance vs. Inventory Ledger Reconciliation

### Principle
Every inventory movement (Goods Receipt, Stock Transfer Dispatch/Receipt, Material Issuance, Production Yield, Quality Hold, Sales Issue) must post BOTH a delta update to `InventoryBalance` AND an immutable `InventoryTransaction` record.

### Mathematical Verification Equation
$$\text{Stock Balance} = \sum_{i} \text{Transaction Quantity}_i$$

### Test Execution Results
- **Location Evaluated:** Central Factory (`E2E-CF-01`)
- **Raw Material (`RM-SODA-01`):**
  - Goods Receipt Transaction: `+2000 kg`
  - Stock Transfer Out Transaction: `-300 kg`
  - Production Consumption Transaction: `-50 kg`
  - **Net Ledger Sum:** `+1650 kg`
  - **Recorded `InventoryBalance` (`availableQuantity + qualityHoldQuantity + reservedQuantity + damagedQuantity + rejectedQuantity`):** `1650 kg`
  - **Delta Variance:** `0.000 kg` (**EXACT MATCH**)
- **Finished Good (`PROD-CLEAN-5L`):**
  - Production Output Yield Transaction: `+100 units`
  - Quality Hold Isolation Transaction: `-2 usable`, `+2 hold`
  - Sales Dispatch Issue Transaction: `-20 units`
  - **Net Ledger Sum:** `+80 units`
  - **Recorded `InventoryBalance` (`availableQuantity` 78 + `qualityHoldQuantity` 2):** `80 units`
  - **Delta Variance:** `0.000 units` (**EXACT MATCH**)

---

## 2. Sales Invoice vs. Payment Collection Reconciliation

### Principle
Customer outstanding balance must equal `grandTotal` minus the sum of all completed payments.

### Mathematical Verification Equation
$$\text{Outstanding Amount} = \text{Invoice Grand Total} - \sum \text{Payment Amounts}$$

### Test Execution Results
- **Invoice `INV-TEST-...`:** Grand Total = `$354.00`
- **Payment `PAY-TEST-...`:** Amount = `$354.00` (`status: COMPLETED`)
- **Updated Invoice Outstanding Amount:** `$0.00` (`status: PAID`)
- **Delta Variance:** `$0.00` (**EXACT MATCH**)
