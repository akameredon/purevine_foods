---
name: Express 5 async route patterns
description: Non-obvious Express 5 patterns required in this codebase to avoid runtime errors and type errors.
---

## Rules

1. **Wildcard routes** must use `/{*splat}` syntax (not `/*` or `*`).
2. **Route params** are `string | string[]` — always parse before use.
3. **Async handlers** must declare return type `: Promise<void>`.
4. **Early returns** after sending a response must use `res.status(N).json(...); return;` pattern — never `return res.json(...)`.
5. **No console.log** — use `req.log` in handlers, singleton `logger` elsewhere (pino-http).
6. **bcryptjs** (pure JS) is used instead of bcrypt (requires native build). Do not switch to bcrypt.

**Why:** Express 5 has stricter async error propagation and TypeScript strict mode catches implicit `void` vs `Promise<void>` mismatches.
