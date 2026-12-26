# Role Permission Test Report

**System:** Villzone ERP  
**Focus:** Role-Based Access Control (RBAC) Verification  

---

## 1. Role Authorization Matrix

| Feature / Action | `OWNER_ADMIN` | `BRANCH_MANAGER` | `PRODUCTION_WORKER` | `MARKETING_EMPLOYEE` |
|---|---|---|---|---|
| Business & Company Profile | Full Access | Blocked (403) | Blocked (403) | Blocked (403) |
| Create / Deactivate Branches | Full Access | Blocked (403) | Blocked (403) | Blocked (403) |
| Manage Staff | Full Access | Allowed IF `canManageStaff=true` | Blocked (403) | Blocked (403) |
| Raw Material Purchases | Full Access | Blocked (403) | Blocked (403) | Blocked (403) |
| BOM Management | Full Access | View / Draft Only | View Only | Blocked (403) |
| Approve Stock Transfers | Full Access | Request Only | Blocked (403) | Blocked (403) |
| Create Production Plan | Full Access | Assigned Branch Only | View Tasks Only | Blocked (403) |
| Approve Batch Completion | Full Access | Assigned Branch Only | Blocked (403) | Blocked (403) |
| Submit Production Report | Full Access | Assigned Branch Only | Allowed (Assigned Tasks) | Blocked (403) |
| Field Visits & Prospects | Full Access | Assigned Branch Only | Blocked (403) | Allowed (Assigned) |

---

## 2. Test Verification Summary

- **Frontend Navigation Guarding:** Non-permitted sidebar items and routes are hidden and blocked by `isRouteAllowedForRole()`.
- **Backend API Guarding:** All REST API write endpoints enforce `requireRoles([...])` or controller-level role checks.
- **Data Isolation:** Branch Managers, Workers, and Marketing Reps are restricted strictly to their assigned `locationId`.
- **Result:** **PASS**
