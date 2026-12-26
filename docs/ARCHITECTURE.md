# ApexChem MML – System Architecture

## Overview
ApexChem MML is a centralized, multi-location Manufacturing Management System designed for soap, detergent powders, cleaning powders, and liquid chemicals. It features a modular monorepo architecture with a Next.js App Router frontend, Node.js/Express TypeScript backend, and MongoDB database managed via Mongoose ODM.

## Architectural Layers
1. **Frontend Layer (`frontend/`)**: Built with Next.js 14+ App Router, Tailwind CSS, TypeScript, and Lucide React icons adhering to the Royal Indigo theme (`#2A1B6A`, `#C9A24A`, `#F4F2FF`, `#0A0A1F`).
2. **Backend API Layer (`backend/`)**: RESTful API architecture under `/api/v1/...`, secure authentication via HTTP-only cookies, JWT tokens, bcrypt password hashing, and strict Role-Based Access Control (RBAC).
3. **Database Layer**: MongoDB document database managed via Mongoose ODM supporting multi-location inventory ledgers, transaction logs, production orders, quality controls, and packaging.
