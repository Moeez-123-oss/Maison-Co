# Admin operations

The API's product mutation endpoints require a JWT with role `admin`. Public registration deliberately assigns only the `customer` role. Do not add a public role-selection field.

Create the first administrator out-of-band using a trusted one-off provisioning script or direct database operation after securely hashing the password with bcrypt (cost 12 or higher). Keep the admin account separate from customer accounts. Rotate credentials after provisioning.

Admin UI: `/admin`. It currently supports listing, adding and archiving catalogue products. Order management, customer support, promotions and reporting screens remain planned.
