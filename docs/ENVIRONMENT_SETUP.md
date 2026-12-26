# ApexChem ERP – Environment & Startup Guide

---

## Prerequisites

- **Node.js:** v18.0.0 or higher (v26 tested)
- **Database:** MongoDB Atlas instance or local MongoDB server
- **Shell:** Windows PowerShell, Command Prompt (`cmd.exe`), or Git Bash

---

## 1. Environment Variable Configuration

### Backend (`D:\Manifacturing\backend\.env`)

Ensure `D:\Manifacturing\backend\.env` contains:

```env
DATABASE_URL="mongodb+srv://manifacture:vijayaprakash1403@cluster0.ixi50bp.mongodb.net/manifacturing"
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=1d
REFRESH_TOKEN_EXPIRES_IN=7d
NEXT_PUBLIC_API_URL="http://localhost:5000/api/v1"
```

> **Note:** Ensure password in `DATABASE_URL` does NOT include template angle brackets `<` and `>`.

---

## 2. Starting the Application

### A. Starting the Backend Server

Open a terminal in `D:\Manifacturing\backend`:

```powershell
# In PowerShell:
cmd /c "npm run dev"

# Or in Command Prompt (cmd.exe):
npm run dev
```

The backend server starts at `http://localhost:5000`. Verify status:
`http://localhost:5000/api/v1/health`

### B. Starting the Frontend Application

Open a terminal in `D:\Manifacturing\frontend`:

```powershell
# In PowerShell:
cmd /c "npm run dev"

# Or in Command Prompt (cmd.exe):
npm run dev
```

The frontend application starts at `http://localhost:3000`.

---

## 3. Production Build Verification

To test production build compilation:

```powershell
# Frontend build:
cd D:\Manifacturing\frontend
cmd /c "npm run build"
```

All 40 pages will compile cleanly to static and dynamic Next.js routes.
