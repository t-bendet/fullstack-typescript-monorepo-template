import "dotenv/config";
import { prisma } from "../index.js";
import seedCatalog from "./catalog.seed.js";
import seedUsers from "./users.seed.js";

try {
  await seedUsers();
  await seedCatalog();
  console.log("Seeded sample users and catalog.");
} finally {
  await prisma.$disconnect();
}
