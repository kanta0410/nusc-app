import assert from "node:assert/strict";
import test from "node:test";
import {
  createSessionToken,
  readSessionUserId,
  sessionCookieOptions,
} from "../src/lib/session";

const SECRET = "test-session-secret-test-session-secret";

test("session cookie is httpOnly and lax", () => {
  const dev = sessionCookieOptions("development");
  assert.equal(dev.httpOnly, true);
  assert.equal(dev.sameSite, "lax");
  assert.equal(dev.secure, false);
  assert.equal(dev.path, "/");
  assert.equal(sessionCookieOptions("production").secure, true);
});

test("session token carries only the user id and rejects tampering", async () => {
  process.env.SESSION_SECRET = SECRET;
  const token = await createSessionToken("user-1");
  assert.equal(await readSessionUserId(token), "user-1");

  const payloadPart = token.split(".")[1];
  const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
  assert.equal(payload.sub, "user-1");
  assert.equal(payload.role, undefined);
  assert.equal(payload.name, undefined);

  const raw = JSON.stringify({ id: "user-1", name: "A", role: "admin" });
  assert.equal(await readSessionUserId(raw), null);

  const [header, payloadText, signature] = token.split(".");
  const body = JSON.parse(Buffer.from(payloadText, "base64url").toString("utf8"));
  body.role = "admin";
  body.sub = "someone-else";
  const tampered = `${header}.${Buffer.from(JSON.stringify(body)).toString("base64url")}.${signature}`;
  assert.equal(await readSessionUserId(tampered), null);

  process.env.SESSION_SECRET = `${SECRET}-other`;
  assert.equal(await readSessionUserId(token), null);
  process.env.SESSION_SECRET = SECRET;
});
