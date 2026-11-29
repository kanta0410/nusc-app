import assert from "node:assert/strict";
import test from "node:test";
import {
  absenceDeleteStatus,
  absenceListScope,
  toAbsenceListItem,
} from "../src/lib/absence-access";
import { toPublicStudent } from "../src/lib/students";

const admin = { id: "admin-1", role: "admin" };
const student = { id: "student-1", role: "student" };
const other = { id: "student-2", role: "student" };

test("activity absence lists are admin only", () => {
  assert.deepEqual(absenceListScope(admin, "activity-1"), {
    kind: "activity",
    activityId: "activity-1",
  });
  assert.deepEqual(absenceListScope(student, "activity-1"), { kind: "forbidden" });
  assert.deepEqual(absenceListScope({ id: "x", role: "Admin" }, "activity-1"), {
    kind: "forbidden",
  });
});

test("students see only their own absences", () => {
  assert.deepEqual(absenceListScope(student, null), { kind: "own" });
  assert.deepEqual(absenceListScope(admin, null), { kind: "all" });
  assert.deepEqual(absenceListScope({ id: "x", role: "guest" }, null), { kind: "forbidden" });
});

test("only the owner or an admin can delete an absence", () => {
  const absence = { student_id: "student-1" };
  assert.equal(absenceDeleteStatus(null, absence), 401);
  assert.equal(absenceDeleteStatus(student, null), 404);
  assert.equal(absenceDeleteStatus(student, absence), 200);
  assert.equal(absenceDeleteStatus(other, absence), 403);
  assert.equal(absenceDeleteStatus(admin, absence), 200);
});

test("public records omit password hashes", () => {
  const studentRecord = toPublicStudent({
    id: "student-1",
    name: "Sample",
    role: "student",
    password: "scrypt$secret-hash",
  });
  assert.deepEqual(studentRecord, { id: "student-1", name: "Sample", role: "student" });
  assert.equal("password" in studentRecord, false);

  const absence = toAbsenceListItem({
    id: "absence-1",
    student_id: "student-1",
    activity_id: "activity-1",
    reason: "授業",
    reason_detail: "detail",
    created_at: "2026-01-01T00:00:00.000Z",
    student: { name: "Sample", password: "scrypt$secret-hash" } as { name: string },
  });
  assert.equal(absence.student_name, "Sample");
  assert.equal("student" in absence, false);
  assert.equal("password" in absence, false);
  assert.equal(JSON.stringify(absence).includes("scrypt"), false);
});
