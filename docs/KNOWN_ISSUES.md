# ApexChem ERP – Known Issues & Troubleshooting

---

## 1. Environment & PowerShell Execution Policy Issues

### Issue 1.1: PowerShell `npm.ps1 cannot be loaded` Security Error
- **Symptom:** Running `npm run dev` or `npx next dev` in Windows PowerShell displays: `File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled on this system`.
- **Root Cause:** Windows PowerShell execution policy defaults to `Restricted` or `RemoteSigned`.
- **Workaround / Fix:**
  1. Option A (Recommended): Use `cmd /c "npm run dev"` in PowerShell.
  2. Option B: Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in the active PowerShell session.
  3. Option C: Run commands inside a standard Windows Command Prompt (`cmd.exe`).

### Issue 1.2: `EPERM: operation not permitted` on `.next` during Build
- **Symptom:** `npm run build` fails with `EPERM` when renaming or deleting files inside `.next`.
- **Root Cause:** Another Node.js process (such as a running `next dev` background server or IDE watcher) holds an active file lock on `.next`.
- **Workaround / Fix:** Stop any running `next dev` instances, then run `cmd /c "npm run build"`.

---

## 2. API Authentication & Role Access Notes

### Issue 2.1: Direct Unauthenticated Requests to Location API Return HTTP 401
- **Symptom:** `GET /api/v1/locations/central-factory` returns `401 Unauthorized` when requested without cookies/headers.
- **Explanation:** This is expected security behavior. All business endpoints require authentication. Use `/api/v1/auth/login` to obtain JWT cookies before calling location APIs.

---

## 3. Technology Stack Alignment Note

### Issue 3.1: Database ORM Specification Alignment
- **Detail:** While project documentation mentions PostgreSQL / Prisma, the active production backend code in `backend/src` is built using MongoDB Atlas and Mongoose ODM models.
- **Resolution:** MongoDB Atlas models in `backend/src/models` are preserved and active.
