# Local development and production setup

## Prerequisites
- Node.js 22 LTS
- npm 10+
- Docker Desktop
- MongoDB replica set (local Docker Compose or managed MongoDB Atlas)

## Local run
1. Clone this repository.
2. Copy `.env.example` to `.env` and set a unique random JWT_SECRET (32+ characters).
3. Run `docker compose up -d` and wait for the mongo-init service to complete. The local MongoDB is configured as a single-node replica set because order checkout uses MongoDB transactions.
4. Run `npm install` from the repository root.
5. Run `npm run dev:api` and `npm run dev:web` in separate terminals.
6. Storefront: http://localhost:3000; API health: http://localhost:4000/api/health; Swagger (development only): http://localhost:4000/docs.

## Provision the first administrator
Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in the root .env file. Use a unique password of at least 14 characters. Run:
`npm run admin:create -w @maison/api`
The script creates or promotes that exact email to admin and hashes the password with bcrypt. Do not expose this script through an HTTP route. Remove the provisioning credentials from .env after use and rotate the administrator password.

## Production deployment

A Render blueprint is provided in `render.yaml` for separate API and storefront services. Connect the repository in Render and review the service plans before deploying. Provision a managed MongoDB Atlas replica set separately; do not use the local Docker database for production. Configure `WEB_ORIGIN` as the exact HTTPS storefront origin and `NEXT_PUBLIC_API_URL` as the API origin ending in `/api`. Add custom domains under the same registrable domain (for example, `shop.example.com` and `api.example.com`) so the SameSite session cookie works across the services.
- Use MongoDB Atlas or a managed replica set; transactions require replica-set support.
- Deploy the web app and API as separate services.
- Configure MONGODB_URI, JWT_SECRET (32+ random characters), WEB_ORIGIN (exact HTTPS storefront origin), API_PORT and NEXT_PUBLIC_API_URL in the respective secret/config stores. Use related custom domains for the web and API services (for example, shop.example.com and api.example.com) so browser cookie policy permits authenticated requests.
- Build web and API using Node 20. Use HTTPS, restrict database network access, enable backups and monitoring, and configure a custom domain.
- Do not use the local Docker MongoDB volume as production storage.
- Configure a transactional email provider and a Pakistan-supported payment provider only after obtaining merchant credentials and validating webhook support.

## Current commerce behavior
- Customer registration and sign-in using HttpOnly, Secure-in-production, SameSite cookies; role assignment is server-controlled.
- Product catalogue and admin product management.
- Shopping bag in browser localStorage.
- Checkout uses server-side prices and MongoDB transaction-based stock reservation.
- Cash on delivery is the only payment method in this codebase. Orders start unpaid and require staff confirmation.
- Admin can inspect orders and update fulfillment status.

## Release gates before accepting real customers
Payment gateway integration and signed webhooks, transactional email delivery, cookie refresh sessions and account recovery, complete privacy/terms/returns content, accessibility and cross-browser QA, load/security testing, error monitoring, production secrets, backups/restore drill, and deployment smoke tests must be completed. This repository has not been independently penetration-tested or deployed to a live merchant environment.
