import { randomBytes, scrypt, timingSafeEqual } from "crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;

function scryptKey(password: string, salt: string, keyLength: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      keyLength,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
      (error, derived) => {
        if (error) reject(error);
        else resolve(derived);
      }
    );
  });
}

export function isPasswordHash(stored: string): boolean {
  return typeof stored === "string" && stored.startsWith("scrypt$");
}

export function requireInitialPassword(): string {
  const password = process.env.INITIAL_PASSWORD ?? "";
  if (password.length < 8) {
    throw new Error("INITIAL_PASSWORD must be set to at least 8 characters");
  }
  return password;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url");
  const hash = await scryptKey(password, salt, KEY_LENGTH);
  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt,
    hash.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!isPasswordHash(stored)) return false;
  const parts = stored.split("$");
  if (parts.length !== 6) return false;

  const [, nRaw, rRaw, pRaw, salt, hashRaw] = parts;
  const N = Number(nRaw);
  const r = Number(rRaw);
  const p = Number(pRaw);
  if (!salt || !hashRaw || N !== SCRYPT_N || r !== SCRYPT_R || p !== SCRYPT_P) {
    return false;
  }

  const expected = Buffer.from(hashRaw, "base64url");
  if (expected.length === 0) return false;

  const actual = await scryptKey(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
