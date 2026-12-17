# Local setup
1. Install Node.js 20+ and Docker Desktop.
2. Copy `.env.example` to `.env`; replace `JWT_SECRET` with a secure random value.
3. Run `docker compose up -d` from the repository root.
4. Run `npm install`.
5. Run `npm run dev:api` and `npm run dev:web` in separate terminals.
6. API: `http://localhost:4000/api/health`; Swagger: `http://localhost:4000/docs`; web: `http://localhost:3000`.

## Before public launch
This is a working foundation, not a completed production commerce operation. Cart persistence and mutation UX, payment provider and signed webhooks, atomic stock reservation, admin order management, shipping/tax configuration, email notifications, returns/refunds, full automated tests, monitoring and cookie-based session hardening must be completed and tested before accepting real orders. Never collect raw card numbers or CVVs.
