---
name: Admin provisioning
description: How to create admin users — the API deliberately rejects "admin" role in the register endpoint.
---

## Rule
Admin accounts cannot be created via `POST /api/auth/register` — the Zod schema blocks the `admin` role enum value (only customer/agent/supplier/aggregator are allowed).

**Why:** Security — no one should be able to self-promote to admin via the public API.

**How to apply:** To seed an admin for testing, generate a bcrypt hash via:
```
node -e "const b=require('./artifacts/api-server/node_modules/bcryptjs');b.hash('password',10).then(h=>console.log(h))"
```
Then insert directly:
```sql
INSERT INTO users (id, email, password_hash, full_name, role)
VALUES (gen_random_uuid(), 'admin@...', '<hash>', 'Admin Name', 'admin')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin';
```
For production, a separate admin seed script or CLI command should be built.
