export function toPublicStudent<T extends { id: string; name: string; role: string }>(
  student: T
) {
  return {
    id: student.id,
    name: student.name,
    role: student.role,
  };
}
