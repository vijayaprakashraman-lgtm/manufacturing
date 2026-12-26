# ApexChem ERP – Implementation Backlog

This document outlines prioritized maintenance, optimization, and enhancement tasks for the ApexChem Manufacturing ERP.

---

## High-Priority Maintenance Tasks

### Task 1: Terminal Script Execution Bypass Documentation & Helper Scripts
- **Priority:** High
- **Description:** Provide seamless `cmd /c` wrapper npm scripts in package.json to prevent PowerShell `PSSecurityException` (`npm.ps1 cannot be loaded`).
- **Files Affected:** `frontend/package.json`, `backend/package.json`, `docs/ENVIRONMENT_SETUP.md`

### Task 2: Express Async Error Handler Uniformity
- **Priority:** Medium
- **Description:** Ensure all route handlers in `backend/src/routes/v1/` properly pass errors to `next(error)` or utilize an async wrapper to prevent unhandled promise rejections.
- **Files Affected:** `backend/src/middleware/errorHandler.js`, `backend/src/controllers/*.js`

### Task 3: Multi-Location Stock Transfer Validation Enhancement
- **Priority:** Medium
- **Description:** Add explicit transaction check on stock transfer receipt to verify target location balance exists before incrementing.
- **Files Affected:** `backend/src/controllers/inventory.controller.js`

### Task 4: JWT Token Refresh Endpoint Wireup
- **Priority:** Low
- **Description:** Verify HTTP-Only refresh token rotation endpoint (`/api/v1/auth/refresh-token`) handles silent renewal on frontend token expiration.
- **Files Affected:** `backend/src/controllers/auth.controller.js`, `frontend/src/services/api.ts`
