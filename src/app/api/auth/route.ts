import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { setSession, clearSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const action = body?.action;
  const name = body?.name;
  const password = body?.password;

  if (action === "logout") {
    clearSession();
    return NextResponse.json({ ok: true });
  }

  if (typeof name !== "string" || typeof password !== "string" || !name || !password) {
    return NextResponse.json(
      { error: "名前またはパスワードが間違っています" },
      { status: 401 }
    );
  }

  const student = await db.getStudentByName(name);
  if (!student || !(await verifyPassword(password, student.password))) {
    return NextResponse.json(
      { error: "名前またはパスワードが間違っています" },
      { status: 401 }
    );
  }

  try {
    await setSession(student.id);
  } catch {
    console.error("Failed to create session");
    return NextResponse.json({ error: "サーバーの設定が不足しています" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, role: student.role, name: student.name });
}
