# Full-stack TypeScript template

A React 19 and Express 5 starter with signup, login, session cookies, category navigation and a cart. The browser and API use the same Zod contracts. Prisma stores accounts, products and carts in MongoDB.

## Run locally

Use Node.js 24.5 or newer, pnpm 10.30 and a MongoDB replica set. The included Docker Compose service runs a single local member for transactions. An existing replica set or Atlas also works.

```sh
pnpm install --frozen-lockfile
cp packages/database/.env.example packages/database/.env
cp apps/server/.env.example apps/server/.env
docker compose up -d --wait
```

Set a random `JWT_SECRET` of at least 32 characters in `apps/server/.env`. Both database URLs must refer to the same development database. Skip the Compose command if you supply MongoDB yourself.

```sh
pnpm db:push
pnpm db:seed
pnpm dev
```

Open [the client](http://localhost:5173) or check [API health](http://localhost:8000/api/v1/health). The client proxies `/api` to port 8000 by default. See [client settings](apps/client/.env.example) to change the ports, proxy target or API base URL.

Seeding is optional. It inserts missing examples, including administrator accounts with a shared sample password. **Only seed a development database.** See the [database guide](packages/database/README.md) for reset and schema commands.

## Commands

| Command                                | Purpose                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm dev`                             | Build dependencies, then watch the apps and shared packages                                   |
| `pnpm dev:client`, `pnpm dev:server`   | Run one app after building its dependencies                                                   |
| `pnpm db:generate`                     | Regenerate the Prisma client after schema edits                                               |
| `pnpm db:push`                         | Apply schema changes and regenerate the client                                                |
| `pnpm types:watch`                     | Watch the shared TypeScript projects after generation                                         |
| `pnpm lint`, `pnpm type-check`         | Check source files across the workspace                                                       |
| `pnpm test`                            | Run regression tests without a live database                                                  |
| `pnpm build`                           | Build both apps and shared packages                                                           |
| `pnpm smoke`                           | Build and check a running API. Set `SMOKE_API_URL` to change the base URL including `/api/v1` |
| `pnpm prod:server`, `pnpm prod:client` | Start the built server or preview the built client                                            |

## What to change

- [Client routes](apps/client/src/app/router.ts) load the home, signup, login and fallback pages. Account and checkout links are placeholders inherited from the storefront.
- [Feature folders](apps/client/src/features) contain forms, queries and cart behavior. The [HTTP client](apps/client/src/lib/api-client.ts) validates responses.
- [API paths](packages/domain/src/api-paths.ts) and [schemas](packages/domain/src) define the shared contract. The [server](apps/server/src) groups handlers and queries by feature.
- [Prisma models](packages/database/prisma/schema) define persistence. Client-only changes can build without Prisma or a database URL.

See the [implementation guide](docs/architecture.md) for access rules, error handling, cart behavior and build details. The [decision log](docs/refactor-decisions.md) records the refactor.

## Deployment

Build the server on the target platform so Prisma packages the matching native query engine. Set the [server variables](apps/server/.env.example) for production and apply the schema separately.

**Breaking change for proxy deployments.** The server used to trust one hop. By default it now trusts none (`TRUST_PROXY_HOPS=0`) and uses the socket address and protocol. Behind a proxy, set this to the exact number of trusted hops, for example `1` for a single TLS terminator. Only decimal digits are accepted. Without this setting, clients behind a proxy share its rate limits.

Block direct access to the backend and require the same hop count on every path. The edge must overwrite incoming `X-Forwarded-For` and `X-Forwarded-Proto` with the client address and original protocol. Subsequent trusted proxies must append the previous hop's address and preserve the original protocol. A shorter path or unsanitized headers can let clients spoof these values.

Serve `apps/client/dist` with a fallback to `index.html` for client routes. Forward `/api` to the server. For a cross-origin client, set `VITE_APP_API_URL` to the full API base URL at build time and send credentials. List every trusted browser origin (including the public origin for same-origin writes) in `ALLOWED_ORIGINS`, separated by commas, with scheme and optional port but no path.

Use HTTPS for both public endpoints. Production sets and clears the HTTP-only session cookie with `Secure` and `SameSite=None` even when the final hop uses HTTP. Browsers may still block third-party cookies. Local HTTP development uses `SameSite=Lax` without `Secure`.

The server rejects unlisted origins before handling requests, even for form posts that skip preflight. Keep `null` off the allowlist because unrelated sandboxed pages can share that origin. Requests without an Origin header are allowed for non-browser clients. This check relies on browsers sending the header and on proxies preserving it. It cannot protect against compromised trusted sites or replace authentication. Consider CSRF tokens for sensitive writes.

## License

MIT. See [source attribution](docs/attribution.md).
