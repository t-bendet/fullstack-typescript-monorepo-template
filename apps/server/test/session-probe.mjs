import assert from "node:assert/strict";
import { startApi } from "./server.mjs";

export async function startProbe(options) {
  const base = await startApi(options);
  const { authRoutes } = await import("../src/auth/routes.ts");
  const { setSession, clearSession, readToken } =
    await import("../src/auth/cookies.ts");
  // Exercise the actual middleware and cookie helpers without a database.
  let writes = 0;
  authRoutes.post("/probe", (req, res) => {
    if (readToken(req) === "session") {
      writes++;
      clearSession(req, res);
    } else {
      setSession(req, res, "session");
    }
    res.json({ ip: req.ip, secure: req.secure });
  });
  return { base, writes: () => writes };
}

export async function checkSession(base, headers, expected, production = true) {
  for (const clearing of [false, true]) {
    const res = await fetch(base + "/probe", {
      method: "POST",
      headers: clearing ? { ...headers, cookie: "jwt=session" } : headers,
    });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), expected);
    const cookie = res.headers.get("set-cookie");
    assert.match(cookie, clearing ? /^jwt=;/ : /^jwt=session;/);
    assert.match(cookie, /; HttpOnly/);
    assert.match(cookie, /; Path=\//);
    assert.equal(cookie.includes("; Secure"), production);
    assert.match(cookie, production ? /SameSite=None/ : /SameSite=Lax/);
    const expires = Date.parse(cookie.match(/Expires=([^;]+)/)[1]);
    assert.ok(clearing ? expires < Date.now() : expires > Date.now());
  }
}
