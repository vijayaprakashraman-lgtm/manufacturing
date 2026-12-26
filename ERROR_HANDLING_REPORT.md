# Error Handling & Validation Report

**System:** Villzone ERP  
**Focus:** Form Validation, API Error Boundaries, and In-Modal Error Alerts  

---

## 1. Summary of Hardening Fixes

### A. In-Modal Error Display
- **Issue:** Previously, form submission or API validation errors were rendered on the main page background behind modal overlays.
- **Fix:** Moved error alert containers (`<AlertCircle />`) directly **inside modal cards** above form inputs for all creation modals (`employees`, `locations`, `suppliers`, `products`, `purchases`, `transfers`, `plans`, `inspections`, `configurations`).
- **Result:** **FIXED**

### B. Isolated Main Page Errors
- **Fix:** Page-level error boxes are now hidden whenever a modal is open (`!isAddModalOpen && errorMsg`), preventing background alert leaks.
- **Result:** **FIXED**

### C. State Auto-Clearing
- **Fix:** Opening any modal automatically clears previous error states (`setErrorMsg('')`), preventing stale errors from persisting.
- **Result:** **FIXED**

---

## 2. HTTP Error Status Code Handling

| HTTP Status | Trigger Condition | Handled In | User Message |
|---|---|---|---|
| **400 Bad Request** | Missing required fields or validation failure | `validation.middleware.js` & Frontend Forms | Specific field error message |
| **401 Unauthorized** | Expired or invalid JWT token | `api.ts` & `auth.middleware.js` | Auto token refresh or redirect to `/login` |
| **403 Forbidden** | Role or branch permission boundary breach | `rbac.middleware.js` | "Permission denied for this operation" |
| **404 Not Found** | Missing record ID | Controllers | "Requested record not found" |
| **409 Conflict** | Duplicate code, username, or email | Controllers | "Record with this code/email already exists" |
| **500 Error** | Server internal error | `errorHandler.js` | Generic safe error message (no stack traces exposed) |
