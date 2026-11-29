import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { hashPassword, requireInitialPassword } from "@/lib/password";
import { toPublicStudent } from "@/lib/students";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const allStudents = await db.getStudents();
  const students = allStudents
    .filter((s) => s.role === "student")
    .map((s) => toPublicStudent(s));
  return NextResponse.json(students);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { name } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "名前を入力してください" }, { status: 400 });
  }
  const existing = await db.getStudentByName(name.trim());
  if (existing) {
    return NextResponse.json({ error: "同じ名前の生徒が既に存在します" }, { status: 400 });
  }

  let initialPassword: string;
  try {
    initialPassword = requireInitialPassword();
  } catch {
    return NextResponse.json({ error: "初期パスワードが設定されていません" }, { status: 500 });
  }

  const student = await db.addStudent(name.trim(), await hashPassword(initialPassword));
  return NextResponse.json(toPublicStudent(student));
}
