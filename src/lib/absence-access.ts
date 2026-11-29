type SessionUser = { id: string; role: string };

export type AbsenceListScope =
  | { kind: "forbidden" }
  | { kind: "activity"; activityId: string }
  | { kind: "own" }
  | { kind: "all" };

export function absenceListScope(
  session: SessionUser,
  activityId: string | null
): AbsenceListScope {
  if (activityId) {
    return session.role === "admin"
      ? { kind: "activity", activityId }
      : { kind: "forbidden" };
  }
  if (session.role === "student") return { kind: "own" };
  if (session.role === "admin") return { kind: "all" };
  return { kind: "forbidden" };
}

export function absenceDeleteStatus(
  session: SessionUser | null,
  absence: { student_id: string } | null
): 200 | 401 | 403 | 404 {
  if (!session) return 401;
  if (!absence) return 404;
  if (session.role === "admin" || session.id === absence.student_id) return 200;
  return 403;
}

export function toAbsenceListItem(absence: {
  id: string;
  student_id: string;
  activity_id: string;
  reason: string;
  reason_detail: string | null;
  created_at: Date | string;
  student?: { name?: string | null } | null;
}) {
  return {
    id: absence.id,
    student_id: absence.student_id,
    activity_id: absence.activity_id,
    reason: absence.reason,
    reason_detail: absence.reason_detail,
    created_at: absence.created_at,
    student_name: absence.student?.name ?? "不明",
  };
}
