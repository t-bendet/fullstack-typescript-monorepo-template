# Full-stack TypeScript template

A React 19 client and Express 5 API share Zod contracts for signup, login and account access. The API stores users in MongoDB through Prisma. The home page shows the signed-in user or links to log in and sign up.

## Run locally

Use Node.js 24.5 or newer and pnpm 10.30.0. Prisma needs a MongoDB replica set for transactions. Use Docker Compose for a local single-member replica set or supply your own development replica set.

From the root of a fresh clone, install dependencies and copy the configuration examples.

```sh
pnpm install --frozen-lockfile
cp packages/database/.env.example packages/database/.env
cp apps/server/.env.example apps/server/.env
```

1. Replace the `JWT_SECRET` placeholder in `apps/server/.env` with a random secret of at least 32 characters. You can generate one locally with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.
2. For the bundled database, run `docker compose up -d --wait`. It binds to localhost on port 27017 and persists data in a volume. For your own replica set, skip Compose and set `DATABASE_URL` in both files.
3. Confirm both URLs point to the same development database. Check shell overrides before applying the schema. Then run the following commands from the root.

```sh
pnpm db:push
pnpm dev
```

Open [the client](http://localhost:5173) and check [API health](http://localhost:8000/api/v1/health). Vite proxies `/api` to port 8000. A fresh database starts empty. Sign up, refresh the page to confirm the session persists, then log out and log back in. The first account is a regular user. Follow the [database guide](packages/database/README.md#provision-the-first-administrator) to promote a verified account through Prisma Studio.

In another terminal, run `pnpm smoke` against the running development API. Anonymous requests to `/api/v1/auth/status` should report `isAuthenticated: false`, while `/api/v1/users/me` should return HTTP 401. Stop the development processes with Ctrl+C. If you started Compose, `docker compose down` keeps the data volume.

## Configuration

Keep local environment files out of Git. Put secrets only in the API or database environment. Values beginning with `VITE_` can appear in the browser bundle.

| Variable                    | Where to set it                                                                   | Meaning                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `DATABASE_URL`              | [Database](packages/database/.env.example) and [server](apps/server/.env.example) | MongoDB connection string including the database name                                       |
| `NODE_ENV`                  | Server                                                                            | `development` for local HTTP or `production` for public HTTPS                               |
| `PORT`                      | Server                                                                            | API port, 8000 in the example                                                               |
| `JWT_SECRET`                | Server                                                                            | Random signing key, at least 32 characters                                                  |
| `JWT_EXPIRES_IN`            | Server                                                                            | Positive token lifetime with units, for example `7d`                                        |
| `JWT_COOKIE_EXPIRES_IN`     | Server                                                                            | Positive cookie lifetime in days, for example `7`                                           |
| `ALLOWED_ORIGINS`           | Server                                                                            | Comma-separated trusted browser origins. Development also allows the localhost client port. |
| `TRUST_PROXY_HOPS`          | Server                                                                            | Trusted proxy count, default `0`. See [deployment](#deployment).                            |
| `VITE_APP_PORT`             | [Client](apps/client/.env.example) and server                                     | Vite port and corresponding development origin, default 5173                                |
| `VITE_APP_API_PROXY_TARGET` | Client                                                                            | Vite development and preview proxy target, default `http://localhost:8000`                  |
| `VITE_APP_API_URL`          | Client                                                                            | Browser API base, default `/api/v1`. Set before building.                                   |
| `SMOKE_API_URL`             | Shell running smoke tests                                                         | Full API base, default `http://localhost:8000/api/v1`                                       |

For custom ports, copy `apps/client/.env.example` to `apps/client/.env` and update the matching server and proxy settings. Restart the apps after changing their environment.

## Commands

Run pnpm from the repository root.

| Command                                     | Purpose                                                          |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `pnpm dev`                                  | Build dependencies, then watch both apps and shared packages     |
| `pnpm dev:client`, `pnpm dev:server`        | Run one app after building its dependencies                      |
| `pnpm db:generate`, `pnpm db:push`          | Regenerate the Prisma client, or apply the schema and regenerate |
| `pnpm types:watch`                          | Watch shared TypeScript projects after generation                |
| `pnpm format`                               | Rewrite TypeScript and Markdown files with Prettier              |
| `pnpm lint`, `pnpm type-check`, `pnpm test` | Check source, types and offline regression tests                 |
| `pnpm build`                                | Build both apps and shared packages                              |
| `pnpm exec turbo run build --filter=client` | Build the client and domain without Prisma or a database URL     |
| `pnpm start`                                | Build and start the API and Vite preview together                |
| `pnpm prod:server`, `pnpm prod:client`      | Start the built API or preview the built client separately       |
| `pnpm smoke`                                | Build and check an already running test API                      |

See the [implementation guide](docs/architecture.md) to trace a request and [add a feature](docs/architecture.md#add-a-feature). The [database guide](packages/database/README.md) covers Studio, schema changes and destructive resets.

## Coding agents

[AGENTS.md](AGENTS.md) is the shared guide for coding agents. `CLAUDE.md` imports it for Claude Code, and the [Copilot instructions](.github/copilot-instructions.md) point to it.

The shared [Claude Code settings](.claude/settings.json) pre-approve the lint, type-check, test, build, generate and format commands, and keep Claude's file tools out of local `.env` files. `.env.example` files stay readable. Hooks in `.claude/hooks` block hand edits to `pnpm-lock.yaml` and commands that reset a database, so run resets yourself. They also run Prettier on TypeScript and Markdown files that Claude edits. The hooks need Node.js, and formatting is skipped until `pnpm install` has run.

In Claude Code, `/verify` runs the workspace checks and `/new-feature <description>` scaffolds a feature following the [feature workflow](docs/architecture.md#add-a-feature). Put personal settings in `.claude/settings.local.json`, which Git ignores. If you rename scripts, update the allowed commands in the settings and the skills in `.claude/skills`. To remove Claude Code support, delete `CLAUDE.md` and `.claude/`.

## Deployment

Install with the frozen lockfile and run `pnpm build` on the target platform so Prisma packages the matching native query engine. Keep the workspace dependencies and generated database output available to the API. Configure the server environment at runtime, set `NODE_ENV=production`, review the database target and apply schema changes separately. Start the built API with `pnpm prod:server`. Check `GET /api/v1/health` after startup. Use a static host for the client. Vite preview is for local checks.

By default the server trusts no proxy hops (`TRUST_PROXY_HOPS=0`) and uses the socket address and protocol. Behind a proxy, set this to the exact number of trusted hops, for example `1` for a single TLS terminator. Use decimal digits only and stay within the JavaScript safe integer range. Without this setting, clients behind a proxy share its rate limits.

Block direct access to the backend and require the same hop count on every path. The edge must overwrite incoming `X-Forwarded-For` and `X-Forwarded-Proto` with the client address and original protocol. Subsequent trusted proxies must append the previous hop's address and preserve the original protocol. A shorter path or unsanitized headers can let clients spoof these values.

Serve `apps/client/dist` with a fallback to `index.html` for client routes. Forward `/api` to the server. For a cross-origin client, set `VITE_APP_API_URL` to the full API base URL at build time and send credentials. List every trusted browser origin (including the public origin for same-origin writes) in `ALLOWED_ORIGINS`, separated by commas, with scheme and optional port but no path.

Use HTTPS for both public endpoints. Production sets and clears the HTTP-only session cookie with `Secure` and `SameSite=None` even when the final hop uses HTTP. Browsers may still block third-party cookies. Local HTTP development uses `SameSite=Lax` without `Secure`.

The server rejects unlisted origins before handling requests, even for form posts that skip preflight. Keep `null` off the allowlist because unrelated sandboxed pages can share that origin. Requests without an Origin header are allowed for non-browser clients. This check relies on browsers sending the header and on proxies preserving it. It cannot protect against compromised trusted sites or replace authentication. Consider CSRF tokens for sensitive writes.

## License

[MIT](LICENSE). See [source attribution](docs/attribution.md).
