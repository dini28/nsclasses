import type { Attempt, DB, Material, Quiz, User } from "./types";
import { announcementVisible, studentCourseIds, teacherCourseIds } from "./rbac";
import { percent } from "./format";

export function byId<T extends { id: string }>(rows: T[], id: string) {
  return rows.find((r) => r.id === id);
}

export function userPublic(u: User) {
  const { passwordHash: _, ...rest } = u;
  return rest;
}

export function courseView(db: DB, courseId: string) {
  const course = byId(db.courses, courseId);
  if (!course) return null;
  const subject = byId(db.subjects, course.subjectId);
  const teacher = byId(db.users, course.teacherId);
  const batch = byId(db.batches, course.batchId);
  const enrolled = db.enrollments.filter((e) => e.courseId === courseId).length;
  return { ...course, subject, teacher, batch, enrolled };
}

export function resolveAttemptScore(db: DB, attempt: Attempt, quiz: Quiz) {
  const questions = quiz.questionIds
    .map((id) => byId(db.questions, id))
    .filter(Boolean);
  let score = 0;
  let max = 0;
  for (const q of questions) {
    if (!q) continue;
    max += q.points;
    const ans = attempt.answers.find((a) => a.questionId === q.id);
    if (!ans) continue;
    const ok =
      ans.selected.length === q.correct.length &&
      ans.selected.every((i) => q.correct.includes(i));
    if (ok) score += q.points;
  }
  return { score, max };
}

export function studentDashboard(db: DB, studentId: string) {
  const courseIds = studentCourseIds(db, studentId);
  const now = Date.now();
  const week = now + 7 * 86400000;
  const upcoming = db.sessions
    .filter((s) => courseIds.includes(s.courseId) && new Date(s.startsAt).getTime() >= now && new Date(s.startsAt).getTime() <= week)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((s) => ({ ...s, course: byId(db.courses, s.courseId) }));

  const pending = db.assignments
    .filter((a) => a.published && courseIds.includes(a.courseId))
    .map((a) => {
      const sub = db.submissions.find((s) => s.assignmentId === a.id && s.studentId === studentId);
      return { assignment: a, submission: sub, course: byId(db.courses, a.courseId) };
    })
    .filter((x) => !x.submission || x.submission.status === "not_started" || x.submission.status === "late" && x.submission.grade == null)
    .filter((x) => !x.submission || x.submission.status !== "graded");

  const recentQuizzes = db.attempts
    .filter((a) => a.studentId === studentId && a.submittedAt)
    .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""))
    .slice(0, 4)
    .map((a) => ({ attempt: a, quiz: byId(db.quizzes, a.quizId) }));

  const att = db.attendance.filter((r) => r.studentId === studentId);
  const present = att.filter((r) => r.status === "present" || r.status === "late").length;
  const attendancePct = percent(present, att.length);

  const unread = db.notifications.filter((n) => n.userId === studentId && !n.read);
  const announcements = db.announcements
    .filter((a) => announcementVisible(db, studentId, "student", a))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  return { upcoming, pending, recentQuizzes, attendancePct, attCount: att.length, unread, announcements };
}

export function teacherDashboard(db: DB, teacherId: string) {
  const courseIds = teacherCourseIds(db, teacherId);
  const classes = db.courses.filter((c) => c.teacherId === teacherId).map((c) => courseView(db, c.id)!);
  const now = Date.now();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const today = db.sessions
    .filter((s) => courseIds.includes(s.courseId) && new Date(s.startsAt) >= todayStart && new Date(s.startsAt) <= todayEnd)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((s) => ({ ...s, course: byId(db.courses, s.courseId) }));

  const queue = db.submissions
    .filter((s) => {
      const asg = byId(db.assignments, s.assignmentId);
      return asg && courseIds.includes(asg.courseId) && s.grade == null && s.submittedAt;
    })
    .map((s) => {
      const assignment = byId(db.assignments, s.assignmentId);
      return {
        submission: s,
        assignment,
        student: byId(db.users, s.studentId),
        course: assignment ? byId(db.courses, assignment.courseId) : undefined,
      };
    })
    .sort((a, b) => (a.submission.submittedAt ?? "").localeCompare(b.submission.submittedAt ?? ""));

  return { classes, today, queue, upcoming: db.sessions.filter((s) => courseIds.includes(s.courseId) && new Date(s.startsAt).getTime() >= now).slice(0, 6) };
}

export function adminDashboard(db: DB) {
  const students = db.users.filter((u) => u.role === "student");
  const teachers = db.users.filter((u) => u.role === "teacher");
  const activeStudents = students.filter((s) => s.active).length;
  const submitted = db.submissions.length;
  const graded = db.submissions.filter((s) => s.grade != null).length;
  const att = db.attendance;
  const present = att.filter((a) => a.status === "present" || a.status === "late").length;
  const scores = db.attempts.filter((a) => a.score != null);
  const avgScore = scores.length
    ? Math.round((scores.reduce((n, a) => n + (a.score! / a.maxScore) * 100, 0) / scores.length) * 10) / 10
    : 0;

  const atRisk = students
    .filter((s) => s.active)
    .map((s) => {
      const rec = att.filter((a) => a.studentId === s.id);
      const p = percent(rec.filter((a) => a.status === "present" || a.status === "late").length, rec.length);
      const attempts = db.attempts.filter((a) => a.studentId === s.id && a.score != null);
      const avg = attempts.length
        ? attempts.reduce((n, a) => n + (a.score! / a.maxScore) * 100, 0) / attempts.length
        : 70;
      return { student: s, attendance: p, avg, risk: p < 75 || avg < 55 };
    })
    .filter((x) => x.risk)
    .slice(0, 8);

  return {
    activeStudents,
    studentCount: students.length,
    teacherCount: teachers.length,
    courseCount: db.courses.length,
    submitted,
    graded,
    attendancePct: percent(present, att.length),
    avgScore,
    atRisk,
    enrollments: db.enrollments.length,
  };
}

export function studentProgress(db: DB, studentId: string) {
  const graded = db.submissions
    .filter((s) => s.studentId === studentId && s.grade != null)
    .sort((a, b) => (a.gradedAt ?? "").localeCompare(b.gradedAt ?? ""))
    .map((s) => {
      const asg = byId(db.assignments, s.assignmentId)!;
      return {
        at: s.gradedAt ?? s.submittedAt,
        label: asg.title,
        pct: (s.grade! / asg.maxMarks) * 100,
        course: byId(db.courses, asg.courseId)?.title,
      };
    });

  const byTopic: Record<string, { correct: number; total: number }> = {};
  db.attempts
    .filter((a) => a.studentId === studentId && a.submittedAt)
    .forEach((att) => {
      const quiz = byId(db.quizzes, att.quizId);
      if (!quiz) return;
      quiz.questionIds.forEach((qid) => {
        const q = byId(db.questions, qid);
        if (!q) return;
        const ans = att.answers.find((x) => x.questionId === qid);
        const ok =
          !!ans &&
          ans.selected.length === q.correct.length &&
          ans.selected.every((i) => q.correct.includes(i));
        byTopic[q.topic] ??= { correct: 0, total: 0 };
        byTopic[q.topic].total += 1;
        if (ok) byTopic[q.topic].correct += 1;
      });
    });

  const courseIds = studentCourseIds(db, studentId);
  const asgTotal = db.assignments.filter((a) => a.published && courseIds.includes(a.courseId)).length;
  const asgDone = db.submissions.filter((s) => s.studentId === studentId && (s.status === "submitted" || s.status === "graded" || s.status === "late")).length;
  const quizTotal = db.quizzes.filter((q) => q.published && courseIds.includes(q.courseId)).length;
  const quizDone = new Set(db.attempts.filter((a) => a.studentId === studentId && a.submittedAt).map((a) => a.quizId)).size;

  const weak = Object.entries(byTopic)
    .map(([topic, v]) => ({ topic, pct: percent(v.correct, v.total), ...v }))
    .sort((a, b) => a.pct - b.pct);

  return {
    graded,
    byTopic: weak,
    completion: {
      assignments: { done: asgDone, total: asgTotal },
      quizzes: { done: quizDone, total: quizTotal },
    },
    summary: weak.length
      ? `Strongest on ${weak[weak.length - 1].topic}. Gap on ${weak[0].topic} (${weak[0].pct}%). Keep the next study block there.`
      : "Take a quiz to build a topic map. Until then, stay current on assignments.",
  };
}

export function searchMaterials(
  db: DB,
  courseIds: string[],
  q: string,
  courseId: string,
  subjectId: string,
) {
  const ql = q.trim().toLowerCase();
  return db.materials
    .filter((m) => courseIds.includes(m.courseId))
    .filter((m) => !courseId || m.courseId === courseId)
    .filter((m) => {
      if (!subjectId) return true;
      const c = byId(db.courses, m.courseId);
      return c?.subjectId === subjectId;
    })
    .filter((m) => {
      if (!ql) return true;
      return [m.title, m.tags.join(" "), m.body, m.fileName].join(" ").toLowerCase().includes(ql);
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function paginate<T>(rows: T[], page: number, per = 12) {
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / per));
  const p = Math.min(Math.max(1, page), pages);
  return { rows: rows.slice((p - 1) * per, p * per), page: p, pages, total, per };
}

export function insightsForTeacher(db: DB, teacherId: string) {
  const courseIds = teacherCourseIds(db, teacherId);
  const studentIds = [...new Set(db.enrollments.filter((e) => courseIds.includes(e.courseId)).map((e) => e.studentId))];
  return studentIds.map((id) => {
    const u = byId(db.users, id)!;
    const att = db.attendance.filter((a) => a.studentId === id && courseIds.includes(byId(db.sessions, a.sessionId)?.courseId ?? ""));
    const present = att.filter((a) => a.status === "present" || a.status === "late").length;
    const subs = db.submissions.filter((s) => s.studentId === id && courseIds.includes(byId(db.assignments, s.assignmentId)?.courseId ?? ""));
    const graded = subs.filter((s) => s.grade != null);
    const avg = graded.length
      ? graded.reduce((n, s) => {
          const asg = byId(db.assignments, s.assignmentId)!;
          return n + (s.grade! / asg.maxMarks) * 100;
        }, 0) / graded.length
      : null;
    return {
      student: u,
      attendance: percent(present, att.length),
      avg: avg == null ? null : Math.round(avg * 10) / 10,
      submitted: subs.length,
    };
  });
}

export function materialDownloadName(m: Material) {
  return m.fileName || `${m.title.replace(/\s+/g, "-").toLowerCase()}.txt`;
}

export function visibleQuizzes(db: DB, courseIds: string[]) {
  return db.quizzes.filter((q) => q.published && !q.pendingReview && courseIds.includes(q.courseId));
}

export type SafeUser = ReturnType<typeof userPublic>;
export type CourseView = NonNullable<ReturnType<typeof courseView>>;
