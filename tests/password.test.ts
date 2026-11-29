import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, isPasswordHash, verifyPassword } from "../src/lib/password";

const sample = "correct-horse-battery";

test("hashPassword stores a scrypt hash, not the password", async () => {
  const hashed = await hashPassword(sample);
  assert.equal(isPasswordHash(hashed), true);
  assert.equal(hashed.includes(sample), false);
  const again = await hashPassword(sample);
  assert.notEqual(hashed, again);
});

test("verifyPassword accepts the same password and rejects others", async () => {
  const hashed = await hashPassword(sample);
  assert.equal(await verifyPassword(sample, hashed), true);
  assert.equal(await verifyPassword("wrong-password", hashed), false);
});

test("verifyPassword rejects plaintext and tampered hashes", async () => {
  assert.equal(await verifyPassword(sample, sample), false);
  assert.equal(await verifyPassword(sample, "scrypt$1$1$1$salt$hash"), false);
  const hashed = await hashPassword(sample);
  const parts = hashed.split("$");
  const hash = parts[5];
  parts[5] = `${hash.slice(0, 4)}${hash[4] === "A" ? "B" : "A"}${hash.slice(5)}`;
  assert.equal(await verifyPassword(sample, parts.join("$")), false);
});
