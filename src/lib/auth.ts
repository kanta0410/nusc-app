import { cookies } from "next/headers";
import { db } from "@/lib/db";
import {
  createSessionToken,
  readSessionUserId,
  sessionCookieOptions,
} from "@/lib/session";

const SESSION_COOKIE = "nusc_session";

export async function setSession(userId: string) {
  const token = await createSessionToken(userId);
  cookies().set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function getSession(): Promise<{ id: string; name: string; role: string } | null> {
  const cookie = cookies().get(SESSION_COOKIE);
  if (!cookie?.value) return null;

  const userId = await readSessionUserId(cookie.value);
  if (!userId) return null;

  const student = await db.getStudentById(userId);
  if (!student) return null;

  return { id: student.id, name: student.name, role: student.role };
}

export function clearSession() {
  cookies().delete(SESSION_COOKIE);
}
