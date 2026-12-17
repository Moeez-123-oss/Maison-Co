# Maison & Co. — E-commerce Monorepo

Premium accessories storefront foundation for jewellery, handbags and everyday accessories, built with Next.js, NestJS and MongoDB.

## Repository structure
- `apps/web` — Next.js App Router storefront
- `apps/api` — NestJS REST API, Mongoose models and admin provisioning script
- `docs` — setup, admin and payment/deployment notes
- `.github/workflows/ci.yml` — API and storefront build pipeline

## Implemented functionality
- Responsive editorial storefront and product catalogue
- Product category navigation, search, price sorting and product detail pages
- About, contact enquiry and newsletter signup pages with database persistence
- Customer registration and login with bcrypt password hashing and HttpOnly session cookies
- Browser-persisted cart and wishlist
- Checkout with server-side price calculation, Pakistan delivery fee rule and cash-on-delivery order creation
- MongoDB transaction-based inventory reservation and stock restoration on eligible order cancellation
- Customer order history
- Admin contact enquiry inbox and COD payment reconciliation
- Admin product create/archive and order fulfillment status management
- Role-protected admin endpoints, DTO validation, JWT expiry, API rate limiting, Helmet and restricted CORS
- Development-only Swagger docs
- Privacy, terms and shipping/returns draft pages
- Docker Compose MongoDB replica set for local transactional testing

## Quick start
1. Copy `.env.example` to `.env`; configure a random JWT secret of at least 32 characters.
2. Run `docker compose up -d` and wait for MongoDB replica-set initialization.
3. Run `npm install` from the repository root.
4. Start API with `npm run dev:api` and storefront with `npm run dev:web`.
5. Provision admin using `npm run admin:create -w @maison/api` after setting ADMIN_EMAIL and a unique ADMIN_PASSWORD (14+ characters) in `.env`.

Full instructions: [docs/SETUP.md](docs/SETUP.md). Go-live requirements: [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md).

## Current payment model
Cash on delivery only. Orders are created as unpaid; staff must confirm and reconcile collection. No card data is collected and no online payment provider is integrated.

## Production launch status
**Not yet certified or verified as production-ready.** A successful CI build, managed MongoDB replica-set deployment, real-domain smoke tests, monitoring/backups, security review and owner-provided operational settings are required. Online payments require a selected Pakistan-supported provider and merchant credentials. Transactional email notifications, session refresh and account recovery, finalized legal/commercial policies, returns/refunds workflow and external courier integration are also launch dependencies. Contact enquiries and newsletter signups are stored in MongoDB but do not yet trigger email notifications. CI currently verifies production builds and audits high/critical production dependencies; it does not replace integration, browser, load or penetration testing. The legal pages in this repository are drafts and must be reviewed and completed by the business owner.

Do not use real customer data or accept public orders until these release gates are complete.
