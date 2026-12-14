# Working in this template

Use pnpm from the repository root. See [setup and commands](../README.md) and the [implementation guide](../docs/architecture.md).

- Keep browser-safe contracts in `packages/domain`. Infer types from schemas. Import Prisma types only in the database package or server.
- Start with the feature's routes and service under `apps/server/src`. Parse input before persistence and use explicit public projections. Express 5 forwards rejected handlers.
- Keep client behavior in `apps/client/src/features`. Use shared API paths and response schemas. Keep user-specific cache entries scoped to the session.
- Run `pnpm lint`, `pnpm type-check`, `pnpm test` and `pnpm build`. With the API running, use `pnpm smoke`.
- Use a disposable development database for sample accounts. The database package's `db:reset` command erases data.

**Last updated** December 14, 2026
