# Implementation guide

## Follow a request

The [client router](../apps/client/src/app/router.ts) loads the [session query](../apps/client/src/features/session.ts) before rendering. It requests `GET /api/v1/auth/status`. For an authenticated session it then requests `GET /api/v1/users/me`. The browser uses [shared paths](../packages/domain/src/api-paths.ts) relative to the API base. The [server](../apps/server/src/app.ts) mounts the same paths under `API_PREFIX` (`/api/v1`).

| Feature  | Contract                               | Handler                                           | Access                                                                              |
| -------- | -------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Sessions | [auth](../packages/domain/src/auth.ts) | [auth routes](../apps/server/src/auth/routes.ts)  | Signup, login and status are public. Password changes and logout require a session. |
| Accounts | [user](../packages/domain/src/user.ts) | [user routes](../apps/server/src/users/routes.ts) | Members manage their own profile. Administrators can list and manage users.         |

Declare a handler with [publicRoute](../apps/server/src/http/request.ts) or [asUser or asAdmin](../apps/server/src/auth/access.ts). Each takes a request schema and an action. Protected handlers authenticate before parsing and pass the user in the second argument. A Bearer header takes precedence over the HTTP-only cookie. Invalid or expired sessions produce an anonymous status on the public endpoint and HTTP 401 on protected endpoints.

Pass parsed values to the feature service. Return its promise through `item`, `page` or `empty` to send the corresponding response. Keep privileged fields out of self-service inputs. For example, an administrator can set a role while a member can only update their own name and email.

The database client filters inactive users on reads, hashes passwords on direct writes and omits sensitive fields by default. Explicit public projections in the server control the fields returned to callers. The [list helper](../apps/server/src/data/list.ts) uses those projections to restrict field selection and ordering. List queries accept `page`, `limit`, `sort` and `fields`. Prefix a sort key with a minus sign for descending order. An administrator can request `/users?fields=name&sort=name` to return just the names in alphabetical order. Use the full DTO schema for unprojected responses.

## Add a feature

1. **Define the contract.** Add a relative path to `apiPaths` and a module in [the domain package](../packages/domain/src). Extend the [request schema](../packages/domain/src/common.ts) for the relevant `params`, `query` and `body`. Share the body schema with the form. Define the public response with `SingleItemResponseSchema`, `ListResponseSchema` or `EmptyResponseSchema`. Infer TypeScript types with `z.infer` and export the module from the [barrel](../packages/domain/src/index.ts). Keep Prisma and server configuration out of these imports.
2. **Implement the API.** Add a feature directory under `apps/server/src` with a router and service. Choose `publicRoute`, `asUser` or `asAdmin`. Take the caller's identity from the authenticated context and pass only parsed inputs to the service. Follow the [user service](../apps/server/src/users/service.ts) for public projections. Mount the router with the other routers under `API_PREFIX` before the unknown-route handler. If persistence changes, update the [Prisma schema](../packages/database/prisma/schema), run `pnpm db:generate` and follow the [database guide](../packages/database/README.md).
3. **Connect the client.** Add a query or mutation under `apps/client/src/features`. Pass the shared response schema and relative path to the [HTTP client](../apps/client/src/lib/api-client.ts). It validates the envelope and returns its `data`. Forward the query's `signal`. Prefix private query keys with `...privateQueryKey` and include the user ID. Keep public queries outside that prefix. Register new pages in the client router.
4. **Test the boundary.** Add [server tests](../apps/server/test) for access, validation and public output and [client tests](../apps/client/test) for the affected behavior. For protected writes, confirm anonymous callers receive 401 before schema validation. For administrator actions, check that ordinary users receive 403. Run the [workspace checks](../README.md#commands) and exercise API changes with `pnpm smoke` against a running disposable test API. Add relevant checks to [the smoke suite](../smoke-test.mjs).

## Errors and recovery

Express forwards rejected handlers to the [error middleware](../apps/server/src/http/errors.ts). It maps Prisma and Zod errors to the [shared error format](../packages/domain/src/app-error.ts). An unrecognized failure gets a generic production message. Only development responses include a stack. The public health endpoint has its own monitoring format.

In the browser, [request](../apps/client/src/lib/api-client.ts) accepts a response schema and Axios options. Pass the query cancellation signal through. The [normalizer](../apps/client/src/lib/errors.ts) interprets HTTP, network and schema failures. Queries retry server and network failures up to twice. The [application fallback](../apps/client/src/components/errors/main.tsx) lets users reload after a startup failure. Forms display field validation errors and report submission failures through a toast.

## Browser sessions

[Session data](../apps/client/src/features/session.ts) is either a public user or null. The router loads it before rendering the page. [Session changes](../apps/client/src/features/session-change.ts) run in sequence. On success they cancel older session reads, cancel and remove queries under `privateQueryKey`, and store the new session. Public queries survive.

## Build boundaries

The client needs only the domain package. The API depends on both domain and database. Turbo builds those packages before the server starts. The root TypeScript project watches the shared packages, while Vite and tsx handle the apps. The [database build](../packages/database/package.json) uses Prisma's ESM generator and copies the native engine alongside compiled files. Regenerate the client after editing Prisma models.
