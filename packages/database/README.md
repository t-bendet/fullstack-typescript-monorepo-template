# @repo/database

This workspace owns the MongoDB schema and Prisma client. Run commands from the repository root.

## Local setup

Follow the [local setup](../../README.md#run-locally) to install dependencies and copy both environment examples. Set `DATABASE_URL` in `packages/database/.env` and `apps/server/.env` to the same development database on a MongoDB replica set. Prisma uses transactions for writes. Check the target host and database name, including any shell override, before applying schema changes.

| Command                                  | Effect                                                                                                                           |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm db:generate`                       | Generate the TypeScript client without connecting to MongoDB.                                                                    |
| `pnpm db:push`                           | Apply the schema and regenerate the client. A new database starts with zero accounts.                                            |
| `pnpm --filter @repo/database db:deploy` | Alias for schema push.                                                                                                           |
| `pnpm --filter @repo/database studio`    | Open Prisma Studio for the configured database.                                                                                  |
| `pnpm --filter @repo/database db:reset`  | **Erase the database**, apply the schema and regenerate the client without creating accounts. Use only on a disposable database. |

## Provision the first administrator

1. Sign up through the app with a unique password. Signup always creates a `USER`, including the first account.
2. Independently verify the intended administrator's identity and ownership of that account. Signup does not verify email ownership. Confirm the account ID with the signed-in user via `GET /api/v1/users/me`.
3. On a database you control, check the target and run `pnpm --filter @repo/database studio` locally. Open `User`, match the verified ID and email, change only `role` to `ADMIN`, save and close Studio.
4. Have the administrator sign in again and confirm that `GET /api/v1/users/me` returns the new role.

## Breaking schema change

The Prisma client now exposes only the `User` model and `ROLE` enum. The former commerce models, embedded types and user cart relation are gone. Back up existing data and plan any collection or index cleanup separately. Do not assume schema changes delete existing collections.

Removing the seed scripts **does not revoke existing demo credentials**. Audit old accounts, including administrators, and disable unwanted accounts or rotate their credentials before exposing an upgraded deployment.

## Build and use

`pnpm --filter @repo/database build` generates the client, compiles the package and copies the native Prisma engine beside the emitted JavaScript. Build on the target platform. After a build, `pnpm --filter @repo/database build:watch` recompiles TypeScript changes. Regenerate after editing the schema in `packages/database/prisma/schema/`.

```ts
import { prisma } from "@repo/database";

const users = await prisma.user.findMany();
```

The extended client filters inactive users on reads and excludes passwords, password confirmations and active flags from the default user result. Direct user writes through this client hash passwords. Editing records in Studio bypasses these application checks. Validate the password and its confirmation before writing.
