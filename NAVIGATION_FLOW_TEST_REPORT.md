# Navigation Flow Test Report

**System:** Villzone ERP  
**Module:** Sidebar, Header, Breadcrumbs, CategorySubNav & Route Guarding  

---

## 1. Sidebar Navigation Verification

| Menu Item | Path | Target Role Access | Active Highlight | Result |
|---|---|---|---|---|
| Dashboard | `/` or `/branch-dashboard` etc. | All Roles | YES | PASS |
| Company Profile | `/company` | `OWNER_ADMIN` | YES | PASS |
| Locations | `/locations` | `OWNER_ADMIN` | YES | PASS |
| Branches | `/branches` | `OWNER_ADMIN` | YES | PASS |
| Employees | `/employees` | `OWNER_ADMIN`, `BRANCH_MANAGER` (with staff perm) | YES | PASS |
| Products | `/products` | `OWNER_ADMIN`, `BRANCH_MANAGER`, `WORKER`, `MARKETING` | YES | PASS |
| Bill of Materials | `/boms` | `OWNER_ADMIN`, `BRANCH_MANAGER`, `WORKER` | YES | PASS |
| Production Plans | `/production/plans` | `OWNER_ADMIN`, `BRANCH_MANAGER`, `WORKER` | YES | PASS |
| Execution Batches | `/execution/batches` | `OWNER_ADMIN`, `BRANCH_MANAGER`, `WORKER` | YES | PASS |
| Suppliers | `/suppliers` | `OWNER_ADMIN` | YES | PASS |
| Raw Materials | `/raw-materials` | `OWNER_ADMIN` | YES | PASS |
| Purchases | `/purchases` | `OWNER_ADMIN` | YES | PASS |
| Inventory | `/inventory` | `OWNER_ADMIN`, `BRANCH_MANAGER` | YES | PASS |
| Stock Transfers | `/inventory/transfers` | `OWNER_ADMIN`, `BRANCH_MANAGER` | YES | PASS |
| Customers | `/sales/customers` | `OWNER_ADMIN`, `BRANCH_MANAGER`, `MARKETING` | YES | PASS |
| Sales Invoices | `/sales/invoices` | `OWNER_ADMIN`, `BRANCH_MANAGER` | YES | PASS |
| Payments | `/sales/payments` | `OWNER_ADMIN`, `BRANCH_MANAGER` | YES | PASS |
| Marketing Prospects | `/marketing/prospects` | `OWNER_ADMIN`, `MARKETING` | YES | PASS |
| Daily Reports | `/marketing/reports` | `OWNER_ADMIN`, `MARKETING` | YES | PASS |
| Reports & Settings | `/reports`, `/settings` | `OWNER_ADMIN` | YES | PASS |

---

## 2. Router Guarding Verification

- **Direct URL Access Guard:** `DashboardLayout.tsx` calls `isRouteAllowedForRole(pathname, role, canManageStaff)`. Unauthorized role access attempts trigger an immediate client-side redirect to the user's home dashboard (`/branch-dashboard`, `/worker-dashboard`, or `/marketing-dashboard`).
- **Invalid `/undefined` Subroute Guard:** Cleanly redirects any malformed `/undefined` subroute URLs back to `/`.
