# Villzone ERP – Manufacturing Management System

Centralized, multi-location manufacturing management application for soap, detergent powder, cleaning powders, liquid chemicals, and other chemical-based products.

## Technology Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Royal Indigo Design System
- **Backend:** Node.js, Express.js, TypeScript, REST API Architecture
- **Database:** MongoDB, Mongoose ODM
- **Architecture:** Modular Monorepo

## User Types

1. **Owner / Super Admin:** Manages entire business, central factory, branches, global inventory, global sales, financial reports.
2. **Branch Manager:** Manages branch operations, branch inventory, local production, branch sales.
3. **Production Workers:** Executes individual and team-based worker production tasks.
4. **Marketing Employees:** Manages marketing campaigns, client acquisition, sales leads.

## Project Structure

```
manufacturing-management/
  frontend/       # Next.js App Router application & Royal Indigo UI shell
  backend/        # Express.js REST API service with Mongoose ODM models
  docs/           # Architecture and API documentation
  README.md
  .gitignore
  .env.example
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (v5.0+ recommended)
- npm or yarn or pnpm

### Environment Configuration

1. Copy `.env.example` to `.env` in the root and respective subdirectories.
2. Update `DATABASE_URL` with your MongoDB connection string.

### Installation & Setup

1. **Database Setup:**
   ```bash
   cd database
   npm install
   npx prisma db push
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## API Endpoints

- `GET /api/v1/health` - Application health check and database connection status.
