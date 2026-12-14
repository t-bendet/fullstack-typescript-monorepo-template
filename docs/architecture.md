# Implementation guide

## Follow a request

Start with [API paths](../packages/domain/src/api-paths.ts). The server mounts feature routers under the API prefix. The browser uses paths relative to its configured API base, which already includes the prefix.

| Feature    | Contract                                       | Handler                                                    | Access                                                                              |
| ---------- | ---------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Sessions   | [auth](../packages/domain/src/auth.ts)         | [auth routes](../apps/server/src/auth/routes.ts)           | Signup, login and status are public. Password changes and logout require a session. |
| Accounts   | [user](../packages/domain/src/user.ts)         | [user routes](../apps/server/src/users/routes.ts)          | Members manage their own profile. Administrators can list and manage users.         |
| Navigation | [category](../packages/domain/src/category.ts) | [category routes](../apps/server/src/categories/routes.ts) | Reads are public. Writes require an administrator.                                  |
| Cart       | [cart](../packages/domain/src/cart.ts)         | [cart routes](../apps/server/src/cart/routes.ts)           | All server cart operations require a session. Item changes check ownership.         |

Wrap protected handlers in [asUser or asAdmin](../apps/server/src/auth/access.ts). Both pass the authenticated user directly to the handler. A Bearer header takes precedence over the HTTP-only cookie. Invalid or expired sessions produce an anonymous status on the public endpoint and HTTP 401 on protected endpoints.

Call [parseRequest](../apps/server/src/http/request.ts) with the feature schema. Pass the parsed values to the feature service. Keep privileged fields out of self-service inputs. For example, an administrator can set a role while a member can only update their own name and email.

The database client filters inactive users on reads, hashes passwords on direct writes and omits sensitive fields by default. Explicit public projections in the server control the fields returned to callers. The [list helper](../apps/server/src/http/list.ts) uses those projections to restrict field selection and ordering. List queries accept `page`, `limit`, `sort` and `fields`. Prefix a sort key with a minus sign for descending order. A query such as `/categories?fields=name&sort=name` returns partial rows. Use the full DTO schema for unprojected responses.

## Errors and recovery

Express forwards rejected handlers to the [error middleware](../apps/server/src/http/errors.ts). It maps Prisma and Zod errors to the [shared error format](../packages/domain/src/app-error.ts). An unrecognized failure gets a generic production message. Only development responses include a stack. The public health endpoint has its own monitoring format.

In the browser, [request](../apps/client/src/lib/api-client.ts) accepts a response schema and Axios options. Pass the query cancellation signal through. The [normalizer](../apps/client/src/lib/errors/errors.ts) interprets HTTP, network and schema failures. Queries retry server and network failures up to twice. The [component boundary](../apps/client/src/components/errors/safe-render-with-error-block.tsx) offers a local retry and rethrows critical failures to the enclosing boundary. Forms display field validation errors and report submission failures through a toast.

## Sessions and carts

[Session data](../apps/client/src/features/auth/api/session.ts) is either a public user or null. The router loads it alongside category prefetching. Auth changes replace that data and discard previous cart queries. Each cart cache key includes the user ID or the guest identity.

The [guest cart](../apps/client/src/features/cart/api/local-cart.ts) reads saved items from browser storage. It uses product IDs for item changes. Server carts use cart item IDs. Both compute totals with the shared cart contract. The [server merge](../apps/server/src/cart/service.ts) combines repeated product IDs and increments quantities in a transaction. A direct add rejects a missing product. Sync skips discontinued products so a saved cart can still transfer.

## Build boundaries

The client needs only the domain package. The API depends on both domain and database. Turbo builds those packages before the server starts. The root TypeScript project watches the shared packages, while Vite and tsx handle the apps. The [database build](../packages/database/package.json) uses Prisma's ESM generator and copies the native engine alongside compiled files. Regenerate the client after editing Prisma models.

**Last updated** December 14, 2026
