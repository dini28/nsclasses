"use server";

import { promises as fs } from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { requireRole } from "./auth";
import { nid, nowIso, uploadRoot, writeDb } from "./store";
import { ALLOWED_UPLOAD, MAX_UPLOAD_BYTES, passwordChangeSchema, profileSchema } from "./validation";
import { checkPassword, hashPassword } from "./auth";
import type { ActionState } from "./actions-auth";
import type { AssignmentStatus } from "./types";

function revalidateStudent() {
  revalidatePath("/student", "layout");
}

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["student", "teacher", "admin"]);
  const parsed = profileSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    bio: String(formData.get("bio") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      fieldErrors[String(i.path[0])] ??= i.message;
    });
    return { fieldErrors };
  }
  await writeDb((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return;
    u.name = parsed.data.name.trim();
    u.phone = parsed.data.phone ?? "";
    u.bio = parsed.data.bio ?? "";
  });
  revalidateStudent();
  revalidatePath("/teacher", "layout");
  revalidatePath("/admin", "layout");
  return { ok: "Profile saved." };
}

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["student", "teacher", "admin"]);
  const parsed = passwordChangeSchema.safeParse({
    current: String(formData.get("current") ?? ""),
    next: String(formData.get("next") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      fieldErrors[String(i.path[0])] ??= i.message;
    });
    return { fieldErrors };
  }
  const fresh = await writeDb(async (db) => db.users.find((u) => u.id === user.id));
  if (!fresh) return { error: "Account missing." };
  if (!(await checkPassword(parsed.data.current, fresh.passwordHash))) {
    return { fieldErrors: { current: "Current password is wrong." } };
  }
  await writeDb(async (db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (u) u.passwordHash = await hashPassword(parsed.data.next);
  });
  return { ok: "Password updated." };
}

export async function submitAssignment(assignmentId: string, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["student"]);
  const note = String(formData.get("note") ?? "");
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length && !note.trim()) return { error: "Attach a file or write a short note." };
  for (const f of files) {
    if (f.size > MAX_UPLOAD_BYTES) return { error: `${f.name} is over 8 MB.` };
    if (f.type && !ALLOWED_UPLOAD.includes(f.type) && !f.name.match(/\.(pdf|png|jpe?g|webp|txt|md|docx?)$/i)) {
      return { error: `${f.name} is not an allowed type.` };
    }
  }

  const result = await writeDb(async (db) => {
    const asg = db.assignments.find((a) => a.id === assignmentId && a.published);
    if (!asg) return { error: "Assignment not found." };
    const enrolled = db.enrollments.some((e) => e.studentId === user.id && e.courseId === asg.courseId);
    if (!enrolled) return { error: "You are not enrolled in this course." };
    const late = new Date(asg.dueAt) < new Date();
    const existing = db.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === user.id);
    if (existing?.status === "graded") return { error: "This work is already graded." };
    if (late && existing?.submittedAt && new Date(existing.submittedAt) < new Date(asg.dueAt) === false) {
      /* still allow resubmit after deadline only if not graded; mark late */
    }
    if (late && !existing) {
      /* first submit after due: allowed, marked late */
    }
    const saved: { name: string; mime: string; size: number; diskPath: string }[] = [];
    const stamp = nid("file");
    for (const f of files) {
      const buf = Buffer.from(await f.arrayBuffer());
      const safe = f.name.replace(/[^\w.\-]+/g, "_");
      const diskPath = path.join(user.id, stamp + "_" + safe);
      const abs = path.join(uploadRoot, diskPath);
      await fs.mkdir(path.dirname(abs), { recursive: true }).catch(() => undefined);
      await fs.writeFile(abs, buf).catch(() => undefined);
      saved.push({ name: f.name, mime: f.type || "application/octet-stream", size: f.size, diskPath });
    }
    const status: AssignmentStatus = late ? "late" : "submitted";
    if (existing) {
      existing.files = saved.length ? saved : existing.files;
      existing.textNote = note;
      existing.submittedAt = nowIso();
      existing.status = status;
      existing.late = late || existing.late;
      existing.grade = null;
      existing.feedback = "";
      existing.gradedBy = null;
      existing.gradedAt = null;
    } else {
      db.submissions.push({
        id: nid("subm"),
        assignmentId,
        studentId: user.id,
        files: saved,
        textNote: note,
        submittedAt: nowIso(),
        status,
        grade: null,
        feedback: "",
        gradedBy: null,
        gradedAt: null,
        late,
      });
    }
    const teacher = db.courses.find((c) => c.id === asg.courseId)?.teacherId;
    if (teacher) {
      db.notifications.push({
        id: nid("nt"),
        userId: teacher,
        title: `Submission: ${asg.title}`,
        body: `${user.name} submitted work${late ? " late" : ""}.`,
        href: "/teacher/grading",
        type: "assignment",
        read: false,
        createdAt: nowIso(),
      });
    }
    return { ok: late ? "Submitted late. The teacher will still see it." : "Submitted." };
  });
  revalidateStudent();
  revalidatePath("/teacher", "layout");
  return result;
}

export async function markNotificationsRead() {
  const { user } = await requireRole(["student", "teacher", "admin"]);
  await writeDb((db) => {
    db.notifications.forEach((n) => {
      if (n.userId === user.id) n.read = true;
    });
  });
  revalidatePath("/", "layout");
}

export async function markOneRead(id: string) {
  const { user } = await requireRole(["student", "teacher", "admin"]);
  await writeDb((db) => {
    const n = db.notifications.find((x) => x.id === id && x.userId === user.id);
    if (n) n.read = true;
  });
  revalidatePath("/", "layout");
}

export async function startAttempt(quizId: string) {
  const { user } = await requireRole(["student"]);
  return writeDb((db) => {
    const quiz = db.quizzes.find((q) => q.id === quizId && q.published && !q.pendingReview);
    if (!quiz) return { error: "Quiz not found." };
    const enrolled = db.enrollments.some((e) => e.studentId === user.id && e.courseId === quiz.courseId);
    if (!enrolled) return { error: "Not enrolled." };
    if (quiz.mode === "graded") {
      const prior = db.attempts.find((a) => a.quizId === quizId && a.studentId === user.id && a.submittedAt);
      if (prior) return { error: "This quiz allows one attempt." };
    }
    const open = db.attempts.find((a) => a.quizId === quizId && a.studentId === user.id && !a.submittedAt);
    if (open) return { attemptId: open.id };
    const maxScore = quiz.questionIds.reduce((n, id) => n + (db.questions.find((q) => q.id === id)?.points ?? 0), 0);
    const attempt = {
      id: nid("att"),
      quizId,
      studentId: user.id,
      answers: [],
      startedAt: nowIso(),
      submittedAt: null,
      score: null,
      maxScore,
      status: "in_progress" as const,
    };
    db.attempts.push(attempt);
    return { attemptId: attempt.id };
  });
}

export async function saveAttemptProgress(attemptId: string, answers: { questionId: string; selected: number[] }[]) {
  const { user } = await requireRole(["student"]);
  await writeDb((db) => {
    const att = db.attempts.find((a) => a.id === attemptId && a.studentId === user.id && !a.submittedAt);
    if (att) att.answers = answers;
  });
}

export async function submitAttempt(attemptId: string, answers: { questionId: string; selected: number[] }[], auto = false) {
  const { user } = await requireRole(["student"]);
  const result = await writeDb((db) => {
    const att = db.attempts.find((a) => a.id === attemptId && a.studentId === user.id);
    if (!att || att.submittedAt) return { error: "Attempt already closed." };
    const quiz = db.quizzes.find((q) => q.id === att.quizId);
    if (!quiz) return { error: "Quiz missing." };
    att.answers = answers;
    att.submittedAt = nowIso();
    att.status = auto ? "auto_submitted" : "submitted";
    let score = 0;
    let max = 0;
    for (const qid of quiz.questionIds) {
      const q = db.questions.find((x) => x.id === qid);
      if (!q) continue;
      max += q.points;
      const ans = answers.find((a) => a.questionId === qid);
      if (!ans) continue;
      const ok = ans.selected.length === q.correct.length && ans.selected.every((i) => q.correct.includes(i));
      if (ok) score += q.points;
    }
    att.maxScore = max;
    if (quiz.mode === "practice") {
      att.score = null;
    } else if (quiz.mode === "graded" && !quiz.resultsReleased) {
      att.score = score;
    } else {
      att.score = score;
    }
    const teacher = db.courses.find((c) => c.id === quiz.courseId)?.teacherId;
    if (teacher && quiz.mode === "graded") {
      db.notifications.push({
        id: nid("nt"),
        userId: teacher,
        title: `Quiz submitted: ${quiz.title}`,
        body: `${user.name} finished the assessment.`,
        href: `/teacher/quizzes/${quiz.id}`,
        type: "quiz",
        read: false,
        createdAt: nowIso(),
      });
    }
    return { ok: true as const, attemptId: att.id, quizId: quiz.id };
  });
  revalidateStudent();
  return result;
}

export async function logPractice(questionId: string, selected: number[]) {
  const { user } = await requireRole(["student"]);
  return writeDb((db) => {
    const q = db.questions.find((x) => x.id === questionId);
    if (!q) return { error: "Question missing." };
    const ok = selected.length === q.correct.length && selected.every((i) => q.correct.includes(i));
    db.practice.push({
      id: nid("prc"),
      studentId: user.id,
      questionId,
      selected,
      correct: ok,
      at: nowIso(),
    });
    return { correct: ok, explanation: q.explanation, correctIndexes: q.correct };
  });
}
