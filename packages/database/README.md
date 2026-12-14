# @repo/database

This workspace owns the MongoDB schema, the Prisma client and sample data.

## Local setup

Copy `.env.example` to `.env` in this package and set `DATABASE_URL` to a MongoDB replica set. Prisma uses transactions for MongoDB writes. Use an isolated development database for sample data.

Run these commands from `packages/database`.

| Command                            | Effect                                                                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm db:generate`                 | Generate the TypeScript client without connecting to MongoDB.                                                                  |
| `pnpm db:push` or `pnpm db:deploy` | Apply the schema and generate the client.                                                                                      |
| `pnpm db:seed`                     | Insert missing sample users, categories and products. Existing matches by email, category name or product slug are left alone. |
| `pnpm db:setup`                    | Push the schema and seed the database.                                                                                         |
| `pnpm db:reset`                    | **Erase the database**, push the schema and seed it. Use only for disposable local data.                                       |

Sample users include administrators with a shared development password. Keep them out of production.

## Build and use

`pnpm build` generates the client, compiles the package and copies the native Prisma engine beside the emitted JavaScript. Build on the target platform. After a build, `pnpm build:watch` recompiles TypeScript changes. Regenerate after editing the schema in `prisma/schema/`.

```ts
import { prisma } from "@repo/database";

const users = await prisma.user.findMany();
```

The extended client filters inactive users on user reads and excludes passwords, password confirmations and active flags from the default user result. Direct user writes hash passwords. Validate the password and its confirmation before writing.

**Last updated** December 14, 2026
