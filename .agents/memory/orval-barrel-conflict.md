---
name: Orval barrel conflict fix
description: Orval zod client with schemas option generates TypeScript interfaces that clash with Zod schema exports in the same barrel.
---

## Rule
Remove `schemas: { path: "generated/types", type: "typescript" }` from the orval zod config, and add a post-codegen patch script (`patch-zod-barrel.js`) to strip the broken `export * from './generated/types'` line that orval still writes into `src/index.ts`.

**Why:** Orval regenerates `lib/api-zod/src/index.ts` on every run (due to `clean: true`). It always adds `export * from './generated/types'` regardless of whether the schemas config is present. When both Zod schemas (`api.ts`) and TypeScript interfaces (`types/`) export the same names (e.g., `CreateOrderBody`), TS2308 fires.

**How to apply:** The codegen script in `lib/api-spec/package.json` already includes `&& node ./patch-zod-barrel.js` between orval and typecheck:libs. Do not remove this step. Do not re-add the `schemas` option to orval config.
