import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { after } from "node:test";

// Each test file runs in a separate process. Set configuration before the
// first app import so environment and limiter state stay local to that file.
export function configure({ mode = "production", hops } = {}) {
  Object.assign(process.env, {
    DOTENV_CONFIG_PATH: ".env.offline-test",
    NODE_ENV: mode,
    PORT: "8000",
    DATABASE_URL: "mongodb://127.0.0.1:1/offline?serverSelectionTimeoutMS=200",
    JWT_SECRET: randomBytes(32).toString("hex"),
    JWT_COOKIE_EXPIRES_IN: "7",
    JWT_EXPIRES_IN: "7d",
    ALLOWED_ORIGINS: "https://client.example",
    VITE_APP_PORT: "5173",
  });
  if (hops === undefined) delete process.env.TRUST_PROXY_HOPS;
  else process.env.TRUST_PROXY_HOPS = hops;
}

export async function startApi(options) {
  configure(options);
  const { default: app } = await import("../src/app.ts");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  after(() => server.close());
  return `http://127.0.0.1:${server.address().port}/api/v1`;
}
