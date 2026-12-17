# Go-live checklist

This repository builds, but a public merchant launch is not complete until every item below is checked in the real deployment environment.

## Infrastructure
- [ ] Create MongoDB Atlas production cluster with replica-set/transaction support.
- [ ] Restrict database network access and create a least-privilege database user.
- [ ] Deploy the Render blueprint in `render.yaml`.
- [ ] Add custom storefront and API domains under the same registrable domain.
- [ ] Set production `MONGODB_URI`, `JWT_SECRET`, exact `WEB_ORIGIN` and `NEXT_PUBLIC_API_URL`.
- [ ] Verify `/api/health/ready` reports database readiness.
- [ ] Configure backups and complete a restore drill.

## Store operations
- [ ] Provision the first administrator using the CLI script; remove bootstrap credentials after use.
- [ ] Replace all example brand/contact details and add a real support mailbox.
- [ ] Add real product descriptions, prices, SKU identifiers, image URLs and verified stock.
- [ ] Confirm the Pakistan delivery fee threshold and courier serviceable regions.
- [ ] Confirm COD reconciliation, order cancellation and refund procedures.
- [ ] Finalize and legally review privacy, terms, shipping and returns pages.

## External services
- [ ] Configure transactional email and verify contact/order notification delivery.
- [ ] Decide whether COD-only is acceptable or select a Pakistan-supported online payment provider; if enabled, implement hosted checkout, signed webhooks, idempotency and refunds.
- [ ] Select and integrate a courier/shipping provider if live tracking or label generation is required.
- [ ] Configure a managed image-storage/CDN provider if staff need direct image uploads.

## Verification
- [ ] Test registration, login, logout, session expiry and unauthorized access.
- [ ] Test product create/edit/archive and stock updates.
- [ ] Test cart, checkout, duplicate cart lines, insufficient stock and concurrent orders.
- [ ] Test order cancellation and verify inventory is restored exactly once.
- [ ] Test COD payment reconciliation and all order status transitions.
- [ ] Test contact and newsletter submission, abuse/rate limits and admin visibility.
- [ ] Run cross-browser/mobile accessibility and checkout QA.
- [ ] Run load testing, security review, dependency audit and monitoring checks.
- [ ] Verify analytics, error reporting, incident contacts and operational runbooks.

## Current known limitations
- Only cash on delivery is implemented; there is no online payment gateway.
- Contact and newsletter data are stored in MongoDB; transactional email is not configured.
- No password reset, refresh-token rotation or MFA.
- No image upload/media-storage integration; admin product images are supplied as URLs.
- No courier API, label generation or live shipment tracking.
- Legal policy pages are drafts, not legal advice.
- CI checks production compilation and high/critical production dependency advisories; it does not run full end-to-end, load or penetration tests.
