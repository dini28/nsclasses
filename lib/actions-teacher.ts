"use server";

import { promises as fs } from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { requireRole } from "./auth";
import { nid, nowIso, uploadRoot, writeDb } from "./store";
import { assignmentSchema, gradeSchema, ALLOWED_UPLOAD, MAX_UPLOAD_BYTES } from "./validation";
import type { ActionState } from "./actions-auth";
import type { AttendanceStatus, Difficulty, QuestionType, QuizMode } from "./types";
import { teacherCourseIds } from "./rbac";

function revTeacher() {
  revalidatePath("/teacher", "layout");
  revalidatePath("/student", "layout");
  revalidatePath("/admin", "layout");
}

export async function upsertAssignment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["teacher", "admin"]);
  const id = String(formData.get("id") ?? "");
  const parsed = assignmentSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    courseId: String(formData.get("courseId") ?? ""),
    dueAt: String(formData.get("dueAt") ?? ""),
    maxMarks: formData.get("maxMarks"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fieldErrors[String(i.path[0])] ??= i.message));
    return { fieldErrors };
  }
  const published = formData.get("published") === "on";
  await writeDb((db) => {
    const courses = user.role === "admin" ? db.courses : db.courses.filter((c) => c.teacherId === user.id);
    if (!courses.some((c) => c.id === parsed.data.courseId)) throw new Error("Not your course.");
    const dueAt = new Date(parsed.data.dueAt).toISOString();
    if (id) {
      const row = db.assignments.find((a) => a.id === id);
      if (!row) return;
      Object.assign(row, { ...parsed.data, dueAt, published });
    } else {
      db.assignments.push({
        id: nid("asg"),
        ...parsed.data,
        dueAt,
        attachments: [],
        published,
        createdBy: user.id,
        createdAt: nowIso(),
      });
    }
  });
  revTeacher();
  return { ok: published ? "Assignment published." : "Draft saved." };
}

export async function gradeSubmission(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["teacher", "admin"]);
  const submissionId = String(formData.get("submissionId") ?? "");
  const parsed = gradeSchema.safeParse({
    grade: formData.get("grade"),
    feedback: String(formData.get("feedback") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fieldErrors[String(i.path[0])] ??= i.message));
    return { fieldErrors };
  }
  const result = await writeDb((db) => {
    const sub = db.submissions.find((s) => s.id === submissionId);
    if (!sub) return { error: "Submission not found." };
    const asg = db.assignments.find((a) => a.id === sub.assignmentId);
    if (!asg) return { error: "Assignment missing." };
    if (user.role === "teacher") {
      const ids = teacherCourseIds(db, user.id);
      if (!ids.includes(asg.courseId)) return { error: "Not your course." };
    }
    if (parsed.data.grade > asg.maxMarks) return { error: `Max marks are ${asg.maxMarks}.` };
    sub.grade = parsed.data.grade;
    sub.feedback = parsed.data.feedback;
    sub.gradedBy = user.id;
    sub.gradedAt = nowIso();
    sub.status = "graded";
    db.notifications.push({
      id: nid("nt"),
      userId: sub.studentId,
      title: `Grade posted: ${asg.title}`,
      body: `${user.name} awarded ${parsed.data.grade} / ${asg.maxMarks}.`,
      href: `/student/assignments/${asg.id}`,
      type: "grade",
      read: false,
      createdAt: nowIso(),
    });
    db.audit.push({
      id: nid("aud"),
      at: nowIso(),
      actorId: user.id,
      action: "grade.submission",
      detail: `${asg.title} · ${sub.studentId} · ${parsed.data.grade}/${asg.maxMarks}`,
    });
    return { ok: "Grade saved. The student can see it now." };
  });
  revTeacher();
  return result;
}

export async function uploadMaterial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["teacher", "admin"]);
  const courseId = String(formData.get("courseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const type = String(formData.get("type") ?? "notes");
  const body = String(formData.get("body") ?? "");
  const url = String(formData.get("url") ?? "");
  const file = formData.get("file");
  if (title.length < 3) return { fieldErrors: { title: "Title is required." } };
  if (!courseId) return { fieldErrors: { courseId: "Pick a course." } };

  await writeDb(async (db) => {
    if (user.role === "teacher" && !teacherCourseIds(db, user.id).includes(courseId)) {
      throw new Error("Not your course.");
    }
    let diskPath: string | undefined;
    let fileName = `${title.replace(/\s+/g, "-").toLowerCase()}.md`;
    let mime = "text/markdown";
    let content = body;
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_UPLOAD_BYTES) throw new Error("File over 8 MB.");
      if (file.type && !ALLOWED_UPLOAD.includes(file.type)) throw new Error("Type not allowed.");
      const buf = Buffer.from(await file.arrayBuffer());
      const safe = file.name.replace(/[^\w.\-]+/g, "_");
      diskPath = path.join("materials", nid("mat") + "_" + safe);
      const abs = path.join(uploadRoot, diskPath);
      await fs.mkdir(path.dirname(abs), { recursive: true }).catch(() => undefined);
      await fs.writeFile(abs, buf).catch(() => undefined);
      fileName = file.name;
      mime = file.type || "application/octet-stream";
      content = content || `[uploaded file: ${file.name}]`;
    }
    db.materials.push({
      id: nid("mat"),
      courseId,
      title,
      type: type as never,
      body: content,
      fileName,
      mime,
      tags,
      version: 1,
      uploadedBy: user.id,
      createdAt: nowIso(),
      url: url || undefined,
      diskPath,
    });
  });
  revTeacher();
  return { ok: "Material added." };
}

export async function markAttendance(sessionId: string, studentId: string, status: AttendanceStatus) {
  const { user } = await requireRole(["teacher", "admin"]);
  await writeDb((db) => {
    const ses = db.sessions.find((s) => s.id === sessionId);
    if (!ses) return;
    if (user.role === "teacher" && !teacherCourseIds(db, user.id).includes(ses.courseId)) return;
    const existing = db.attendance.find((a) => a.sessionId === sessionId && a.studentId === studentId);
    if (existing) {
      existing.status = status;
      existing.markedBy = user.id;
      existing.markedAt = nowIso();
    } else {
      db.attendance.push({
        id: nid("attnd"),
        sessionId,
        studentId,
        status,
        markedBy: user.id,
        markedAt: nowIso(),
      });
    }
  });
  revTeacher();
}

export async function postAnnouncement(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["teacher", "admin"]);
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audience = String(formData.get("audience") ?? "course") as "all" | "role" | "course" | "batch";
  const targetId = String(formData.get("targetId") ?? "") || null;
  if (title.length < 3) return { fieldErrors: { title: "Title is required." } };
  if (body.length < 8) return { fieldErrors: { body: "Write the announcement." } };
  if (user.role === "teacher" && audience !== "course") {
    return { error: "Teachers can post to their own courses only." };
  }
  await writeDb((db) => {
    if (user.role === "teacher" && targetId && !teacherCourseIds(db, user.id).includes(targetId)) {
      throw new Error("Not your course.");
    }
    const ann = {
      id: nid("ann"),
      title,
      body,
      audience: user.role === "teacher" ? ("course" as const) : audience,
      targetId: user.role === "teacher" ? targetId : targetId,
      authorId: user.id,
      createdAt: nowIso(),
    };
    db.announcements.unshift(ann);
    const recipients = db.users.filter((u) => {
      if (!u.active) return false;
      if (ann.audience === "all") return true;
      if (ann.audience === "role") return u.role === ann.targetId;
      if (ann.audience === "course" && ann.targetId) {
        if (u.role === "student") return db.enrollments.some((e) => e.studentId === u.id && e.courseId === ann.targetId);
        if (u.role === "teacher") return db.courses.some((c) => c.id === ann.targetId && c.teacherId === u.id);
      }
      if (ann.audience === "batch" && ann.targetId) {
        const cids = db.courses.filter((c) => c.batchId === ann.targetId).map((c) => c.id);
        return db.enrollments.some((e) => e.studentId === u.id && cids.includes(e.courseId));
      }
      return false;
    });
    recipients.forEach((u) => {
      if (u.id === user.id) return;
      db.notifications.push({
        id: nid("nt"),
        userId: u.id,
        title: ann.title,
        body: ann.body.slice(0, 160),
        href: u.role === "student" ? "/student/notifications" : u.role === "teacher" ? "/teacher/announcements" : "/admin/announcements",
        type: "announcement",
        read: false,
        createdAt: nowIso(),
      });
    });
  });
  revTeacher();
  return { ok: "Announcement posted." };
}

export async function upsertQuiz(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["teacher", "admin"]);
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const courseId = String(formData.get("courseId") ?? "");
  const mode = String(formData.get("mode") ?? "practice") as QuizMode;
  const timeLimitMin = String(formData.get("timeLimitMin") ?? "");
  const questionIds = String(formData.get("questionIds") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const published = formData.get("published") === "on";
  const id = String(formData.get("id") ?? "");
  if (title.length < 3) return { fieldErrors: { title: "Title is required." } };
  if (!courseId) return { fieldErrors: { courseId: "Pick a course." } };
  if (!questionIds.length) return { error: "Select at least one question." };
  await writeDb((db) => {
    if (user.role === "teacher" && !teacherCourseIds(db, user.id).includes(courseId)) throw new Error("Not your course.");
    const payload = {
      courseId,
      title,
      description,
      mode,
      timeLimitMin: timeLimitMin ? Number(timeLimitMin) : null,
      published,
      resultsReleased: mode !== "graded",
      questionIds,
      pendingReview: false,
    };
    if (id) {
      const row = db.quizzes.find((q) => q.id === id);
      if (row) Object.assign(row, payload);
    } else {
      db.quizzes.push({
        id: nid("quiz"),
        ...payload,
        createdBy: user.id,
        createdAt: nowIso(),
      });
    }
  });
  revTeacher();
  return { ok: published ? "Quiz published." : "Quiz saved as draft." };
}

export async function releaseQuizResults(quizId: string) {
  const { user } = await requireRole(["teacher", "admin"]);
  await writeDb((db) => {
    const quiz = db.quizzes.find((q) => q.id === quizId);
    if (!quiz) return;
    if (user.role === "teacher" && !teacherCourseIds(db, user.id).includes(quiz.courseId)) return;
    quiz.resultsReleased = true;
    db.attempts
      .filter((a) => a.quizId === quizId && a.studentId)
      .forEach((a) => {
        db.notifications.push({
          id: nid("nt"),
          userId: a.studentId,
          title: `Results released: ${quiz.title}`,
          body: "Open your quiz history to review scored answers.",
          href: `/student/quizzes/${quiz.id}`,
          type: "quiz",
          read: false,
          createdAt: nowIso(),
        });
      });
  });
  revTeacher();
}

export async function addBankQuestion(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["teacher", "admin"]);
  const prompt = String(formData.get("prompt") ?? "").trim();
  const options = String(formData.get("options") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const correct = String(formData.get("correct") ?? "")
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n));
  const explanation = String(formData.get("explanation") ?? "").trim();
  const topic = String(formData.get("topic") ?? "general").trim();
  const difficulty = String(formData.get("difficulty") ?? "medium") as Difficulty;
  const subjectId = String(formData.get("subjectId") ?? "");
  const type = String(formData.get("type") ?? "single") as QuestionType;
  if (prompt.length < 8) return { fieldErrors: { prompt: "Write the question." } };
  if (options.length < 2) return { fieldErrors: { options: "Need at least two options." } };
  if (!correct.length) return { fieldErrors: { correct: "Mark the correct option index (0-based)." } };
  await writeDb((db) => {
    db.questions.push({
      id: nid("q"),
      quizId: null,
      inBank: true,
      type,
      prompt,
      options,
      correct,
      explanation,
      topic,
      difficulty,
      points: difficulty === "hard" ? 3 : difficulty === "medium" ? 2 : 1,
      subjectId,
    });
    db.audit.push({
      id: nid("aud"),
      at: nowIso(),
      actorId: user.id,
      action: "question.create",
      detail: prompt.slice(0, 80),
    });
  });
  revTeacher();
  return { ok: "Question added to the bank." };
}

export async function approveGeneratedQuiz(quizId: string) {
  const { user } = await requireRole(["teacher", "admin"]);
  await writeDb((db) => {
    const quiz = db.quizzes.find((q) => q.id === quizId);
    if (!quiz) return;
    if (user.role === "teacher" && !teacherCourseIds(db, user.id).includes(quiz.courseId)) return;
    quiz.pendingReview = false;
    quiz.published = true;
  });
  revTeacher();
}
