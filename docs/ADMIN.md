# Administrator operations

Public registration always creates a customer account. It never accepts a role field. Admin endpoints verify the signed JWT role.

Provision the first administrator out-of-band:
1. Set MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD (14+ unique characters) and optional ADMIN_NAME in the root .env.
2. Run `npm run admin:create -w @maison/api`.
3. Remove ADMIN_PASSWORD from the environment after provisioning and rotate credentials when needed.

The script upserts only the exact configured email and bcrypt-hashes the password. Do not create a public admin-registration endpoint.

Admin UI: `/admin`.
- Product catalogue: add and archive products.
- Orders: inspect order details and update fulfillment state.
- Admin API routes require an admin bearer token.

Before launch, add audited staff roles, MFA, staff activity logs, permission scoping and an administrator recovery procedure.
