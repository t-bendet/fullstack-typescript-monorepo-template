import "dotenv/config";
import ms from "ms";
import { z } from "zod";

const port = z.coerce.number().int().min(1000).max(65535);
const config = z
  .object({
    NODE_ENV: z.enum(["development", "production"]),
    PORT: port,
    TRUST_PROXY_HOPS: z
      .string()
      .regex(/^[0-9]+$/)
      .transform(Number)
      .pipe(z.int().nonnegative())
      .default(0),
    DATABASE_URL: z
      .string()
      .regex(
        /^mongodb(?:\+srv)?:\/\/[^/\s]+/,
        "Expected a MongoDB connection string",
      ),
    JWT_SECRET: z
      .string()
      .min(32, "JWT_SECRET must be at least 32 characters for security"),
    JWT_EXPIRES_IN: z.custom<ms.StringValue>(
      (value) =>
        typeof value === "string" &&
        value.length > 0 &&
        ms(value as ms.StringValue) > 0,
      "Invalid ms duration format",
    ),
    JWT_COOKIE_EXPIRES_IN: z.coerce.number().positive(),
    ALLOWED_ORIGINS: z
      .string()
      .default("")
      .transform((origins) =>
        origins
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    VITE_APP_PORT: port.default(5173),
  })
  .safeParse(process.env);

if (!config.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(config.error)}`,
  );
}

export const env = config.data;
