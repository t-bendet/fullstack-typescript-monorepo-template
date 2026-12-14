import { prisma, type Prisma } from "../index.js";

const users: Pick<Prisma.UserCreateInput, "name" | "email" | "role">[] = [
  { name: "admin", email: "admin@example.com", role: "ADMIN" },
  { name: "admin2", email: "admin2@example.com", role: "ADMIN" },
  { name: "admin3", email: "admin3@example.com", role: "ADMIN" },
  { name: "john doe", email: "doe@example.com" },
  { name: "john doe2", email: "doe2@example.com" },
  { name: "john doe3", email: "doe3@example.com" },
];

export default async function seedUsers() {
  const password = "11111111";
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      create: { ...user, password, passwordConfirm: password },
      update: {},
    });
  }
}
