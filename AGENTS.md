# Working in this monorepo

This is a full-stack TypeScript starter. Keep defaults reusable across applications. Run pnpm from the repository root. For prerequisites, local startup and environment files, follow the [README](README.md).

## Changing a feature

- Start with the [request flow](docs/architecture.md) when a change crosses workspace boundaries. Define shared paths and Zod schemas in `packages/domain` and infer TypeScript types from them. Keep this package browser-safe so the client can build without Prisma or a database URL.
- In `apps/server/src`, keep routes and services together by feature. Use the existing access wrappers to authenticate protected requests before validation. Pass parsed input to services and select public fields explicitly. Let Express forward rejected handlers to the shared error middleware.
- In `apps/client/src/features`, use the shared paths and response schemas with the [HTTP client](apps/client/src/lib/api-client.ts). Forward query cancellation signals and scope private cached data to the current session.
- Add dependencies to the workspace that imports them. Commit the updated pnpm lockfile with manifest changes. Update setup instructions, environment examples and the Claude Code settings and skills in `.claude` when commands or configuration change.

## Database and verification

- Edit Prisma schemas in `packages/database/prisma/schema` and run `pnpm db:generate` to refresh generated code. Check the target database before applying schema changes. Use a disposable replica set for integration tests. The [database package](packages/database/README.md) reset command erases data. Don't run it or other reset commands yourself. Ask the user to run resets.
- Keep secrets out of tracked files and client build variables. Use placeholders in examples.
- Add regression coverage alongside the affected app's tests. Run `pnpm lint`, `pnpm type-check`, `pnpm test` and `pnpm build` for code changes. For API changes, also run `pnpm smoke` against a running test server. Set `SMOKE_API_URL` to its full API base including `/api/v1` when overriding the default. In Claude Code, the `/verify` skill runs these checks.
