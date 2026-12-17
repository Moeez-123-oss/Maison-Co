# Security notes
- Keep `.env` out of Git; use deployment secret stores.
- Set a random JWT secret of at least 32 characters.
- Use HTTPS, strict CORS origins, least-privilege MongoDB credentials and backups.
- Passwords are hashed with bcrypt 6; do not expose password hashes.
- Customer sessions use HttpOnly cookies; use HTTPS and same-site custom domains for storefront/API.
- API rate limiting, input validation, origin allow-listing and Helmet headers are enabled.
- Payment card details must be handled by a PCI-compliant payment provider. Never store PAN/CVV.
- Verify provider webhook signatures before updating payment/order status.
- Add rate limiting, audit logs, monitoring, dependency scans and secure HttpOnly cookie sessions before public launch.
