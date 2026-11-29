import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  absenceDeleteStatus,
  absenceListScope,
  toAbsenceListItem,
} from "@/lib/absence-access";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const scope = absenceListScope(session, searchParams.get("activity_id"));

  if (scope.kind === "forbidden") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (scope.kind === "activity") {
    const absences = await db.getAbsencesByActivity(scope.activityId);
    return NextResponse.json(absences.map(toAbsenceListItem));
  }

  if (scope.kind === "own") {
    const absences = await db.getAbsencesByStudent(session.id);
    return NextResponse.json(absences);
  }

  const absences = await db.getAbsences();
  return NextResponse.json(absences);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { activity_id, reason, reason_detail } = await req.json();
  if (!activity_id || !reason) {
    return NextResponse.json({ error: "全ての項目を入力してください" }, { status: 400 });
  }

  const existing = await db.getAbsenceByStudentAndActivity(session.id, activity_id);
  if (existing) {
    return NextResponse.json({ error: "既に欠席連絡済みです" }, { status: 400 });
  }

  const absence = await db.addAbsence(
    session.id,
    activity_id,
    reason,
    reason_detail ?? ""
  );
  return NextResponse.json(absence);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = body?.id;
  if (typeof id !== "string" || id.length === 0) {
    return NextResponse.json({ error: "不正なリクエストです" }, { status: 400 });
  }

  const absence = await db.getAbsenceById(id);
  const status = absenceDeleteStatus(session, absence);
  if (status !== 200) {
    const error = status === 404 ? "欠席が見つかりません" : "Forbidden";
    return NextResponse.json({ error }, { status });
  }

  await db.deleteAbsence(id);
  return NextResponse.json({ ok: true });
}
