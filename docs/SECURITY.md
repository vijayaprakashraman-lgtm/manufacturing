# ApexChem ERP – Security Architecture

## Authentication & Authorization
- **JWT in HTTP-Only Cookies**: Access tokens and refresh tokens are securely stored in HTTP-only, secure cookies preventing XSS token theft.
- **Role-Based Access Control (RBAC)**: Strict role hierarchy including `OWNER_ADMIN`, `BRANCH_MANAGER`, `PRODUCTION_WORKER`, and `MARKETING_EMPLOYEE`.
- **Location Isolation**: Branch Managers are strictly restricted to their assigned branch location; Owner Admins have consolidated multi-location access.

## Data Protection
- **Password Security**: Bcrypt password hashing with high work factor.
- **Audit Logging**: Comprehensive immutable audit trail tracking logins, data modifications, inventory movements, and invoice issuances.
- **Secure File Storage**: Access-controlled private document repository with MIME type validation.
