import type { DB, Role } from "./types";

export function studentCourseIds(db: DB, studentId: string) {
  return db.enrollments.filter((e) => e.studentId === studentId).map((e) => e.courseId);
}

export function teacherCourseIds(db: DB, teacherId: string) {
  return db.courses.filter((c) => c.teacherId === teacherId).map((c) => c.id);
}

export function canSeeCourse(db: DB, userId: string, role: Role, courseId: string) {
  if (role === "admin") return true;
  if (role === "teacher") return teacherCourseIds(db, userId).includes(courseId);
  return studentCourseIds(db, userId).includes(courseId);
}

export function announcementVisible(
  db: DB,
  userId: string,
  role: Role,
  a: DB["announcements"][number],
) {
  if (a.audience === "all") return true;
  if (a.audience === "role") return a.targetId === role;
  if (a.audience === "course") {
    if (!a.targetId) return false;
    return canSeeCourse(db, userId, role, a.targetId);
  }
  if (a.audience === "batch") {
    if (role === "admin") return true;
    const courses = db.courses.filter((c) => c.batchId === a.targetId);
    return courses.some((c) => canSeeCourse(db, userId, role, c.id));
  }
  return false;
}
