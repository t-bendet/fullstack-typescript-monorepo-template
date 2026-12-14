import bcrypt from "bcrypt";
import { PrismaClient, type Prisma } from "../generated/prisma/client.js";

async function hashPassword(
  data: Pick<Prisma.UserUpdateInput, "password" | "passwordConfirm">,
) {
  const { password } = data;
  const value = typeof password === "string" ? password : password?.set;
  if (value === undefined) {
    if (data.passwordConfirm !== undefined) {
      throw new Error("Cannot update password confirmation without a password");
    }
    return false;
  }
  const hash = await bcrypt.hash(value, 12);
  data.password = hash;
  data.passwordConfirm = hash;
  return true;
}

async function changePassword(data: Prisma.UserUpdateInput) {
  if (await hashPassword(data)) data.passwordChangedAt = new Date();
}

export const prisma = new PrismaClient({
  omit: {
    user: { password: true, passwordConfirm: true, active: true },
  },
}).$extends({
  query: {
    user: {
      async $allOperations({ operation, args, query }) {
        switch (operation) {
          case "findUnique":
          case "findUniqueOrThrow":
          case "findFirst":
          case "findFirstOrThrow":
          case "findMany":
          case "aggregate":
          case "count":
          case "groupBy":
            args.where = { ...args.where, active: { not: false } };
            break;
          case "create":
            await hashPassword(args.data);
            break;
          case "createMany":
            for (const row of [args.data].flat()) await hashPassword(row);
            break;
          case "update":
          case "updateMany":
            await changePassword(args.data);
            break;
          case "upsert":
            await hashPassword(args.create);
            await changePassword(args.update);
            break;
        }
        return query(args);
      },
    },
  },
  model: {
    user: {
      validatePassword(candidate: string, hash: string) {
        return bcrypt.compare(candidate, hash);
      },
    },
  },
});
