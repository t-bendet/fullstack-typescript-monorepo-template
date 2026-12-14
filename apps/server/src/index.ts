import { env } from "./env.js";
import { prisma } from "@repo/database";
import figlet from "figlet";
import app from "./app.js";

function logStartup(message: string) {
  console.log(
    env.NODE_ENV === "development"
      ? figlet.textSync(message, {
          font: "Ogre",
          horizontalLayout: "controlled smushing",
          verticalLayout: "default",
          width: 100,
          whitespaceBreak: true,
        })
      : message,
  );
}

try {
  await prisma.$connect();
} catch (error) {
  console.error("Database connection failed", error);
  process.exit(1);
}
logStartup("Database connected");

const server = app.listen(env.PORT, (error) => {
  if (error) {
    console.error("Server startup failed", error);
    shutdown(1);
    return;
  }
  logStartup(`Server listening on port ${env.PORT}`);
});

function shutdown(exitCode: number) {
  server.close(async () => {
    try {
      await prisma.$disconnect();
    } catch (error) {
      console.error("Database disconnect failed", error);
      process.exit(1);
    }
    process.exit(exitCode);
  });
}

process.once("unhandledRejection", (error) => {
  console.error("Unhandled rejection", error);
  shutdown(1);
});
process.once("SIGTERM", () => shutdown(0));
process.once("SIGINT", () => shutdown(0));
