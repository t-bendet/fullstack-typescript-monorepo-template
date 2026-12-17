---
name: new-feature
description: Scaffold a full-stack feature across the domain contract, API route and service, client query or mutation, and tests, following docs/architecture.md.
argument-hint: <feature description>
disable-model-invocation: true
---

# Add a feature: $ARGUMENTS

Read [docs/architecture.md](../../../docs/architecture.md), especially "Add a feature", before writing code. Use the existing user feature as the reference implementation for each layer.

## 0. Confirm the design

Before editing, state your plan and ask about anything the request leaves open:

- the resource name, its fields and whether it needs persistence
- the endpoints, with method and path for each
- the access for each endpoint: `publicRoute`, `asUser` or `asAdmin`
- which fields are public in responses, and which inputs only administrators may set

## 1. Define the contract in `packages/domain/src`

- Add relative paths to `apiPaths` in `api-paths.ts`.
- Add a module for the feature. Extend the request schema from `common.ts` for `params`, `query` and `body`. Define responses with `SingleItemResponseSchema`, `ListResponseSchema` or `EmptyResponseSchema`.
- Infer types with `z.infer`. Export the module from `index.ts`.
- Keep the package browser-safe: no Prisma, Node-only or server configuration imports.

## 2. Persist data, if needed

- Edit the schema in `packages/database/prisma/schema` and run `pnpm db:generate`.
- Don't run `db:push` unless the user confirms the target database. Claude is blocked from resetting a database; ask the user to run any reset. See `packages/database/README.md`.

## 3. Implement the API in `apps/server/src/<feature>/`

- Add `routes.ts` and `service.ts`, modeled on `apps/server/src/users/`.
- Declare handlers with `publicRoute` (`http/request.ts`) or `asUser`/`asAdmin` (`auth/access.ts`), so protected routes authenticate before validation.
- Take the caller's identity from the authenticated context. Pass only parsed input to the service.
- Select public fields explicitly with a projection. Use `data/list.ts` for list endpoints.
- Return through `item`, `page` or `empty`. Let rejected promises reach the shared error middleware; don't add local try/catch for HTTP errors.
- Mount the router in `app.ts` under `API_PREFIX`, before the unknown-route handler.

## 4. Connect the client in `apps/client/src/features/`

- Add queries or mutations with the shared path and response schema through `lib/api-client.ts`.
- Forward the query `signal`.
- Prefix private query keys with `...privateQueryKey` and include the user ID. Keep public queries outside that prefix.
- Share the domain body schema with any form. Register new pages in the client router.

## 5. Test the boundary

- Add server tests in `apps/server/test` for access, validation and public output. For protected writes, assert that anonymous callers get 401 before schema validation. For administrator actions, assert that ordinary users get 403.
- Add client tests in `apps/client/test` for the affected behavior.
- Add relevant checks to `smoke-test.mjs` for new public behavior.

## 6. Verify

Run the `/verify` skill and report the results.
