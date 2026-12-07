# Zip Royal Tea Stall

This project keeps the existing Vite React 3D storefront and adds an Express/MySQL backend. Authentication uses secure HttpOnly in-memory session cookies (no JWT). Checkout supports Cash on Delivery only; Razorpay and SMTP are not used.

## Windows prerequisites
1. Install Node.js 18 or newer: https://nodejs.org/
2. Install MySQL 8 and optionally MySQL Workbench.
3. Open PowerShell in this folder.

## Database
1. Open MySQL Workbench and run `database/schema.sql`.
2. Run `database/seed.sql`.
3. Copy `server/.env.example` to `server/.env`.
4. Set `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `CLIENT_URL`.

The schema can be rerun safely after updates to create newly added tables. Signed-in customers can leave one website review and one review per product; submitting again updates their existing review.

## Backend
```powershell
cd C:\Users\hp\teashop\server
npm.cmd install
npm.cmd run create-admin -- admin@example.com your-secure-password
npm.cmd run dev
```
PowerShell execution-policy alternative: use `npm.cmd` instead of `npm`.

## Frontend
```powershell
cd C:\Users\hp\teashop\client
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Open the customer site at http://localhost:5173 and the admin portal at http://localhost:5173/admin after signing in with the initial admin account.

## API
The backend runs at http://localhost:5000. Health check: `GET http://localhost:5000/api/health`.

## Production build
```powershell
cd C:\Users\hp\teashop\client
npm.cmd run build
cd C:\Users\hp\teashop\server
npm.cmd start
```
Configure HTTPS, secure cookie settings and an external session store for a multi-instance production deployment.
