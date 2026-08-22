"use server";

import { requireRole } from "./auth";
import { nid, nowIso, readDb, writeDb } from "./store";
import { answerQuestion, generateQuestionsFromMaterial } from "./ai";
import { studentCourseIds, teacherCourseIds } from "./rbac";
import { revalidatePath } from "next/cache";

export async function sendAssistantMessage(threadId: string | null, content: string) {
  const { user } = await requireRole(["student"]);
  const text = content.trim();
  if (text.length < 2) return { error: "Write a question." };

  return writeDb(async (db) => {
    const today = nowIso().slice(0, 10);
    const usage = db.aiUsage.find((u) => u.userId === user.id && u.date === today);
    const count = usage?.count ?? 0;
    if (count >= db.settings.aiDailyLimit) {
      return { error: `Daily assistant limit (${db.settings.aiDailyLimit}) reached.` };
    }
    if (usage) usage.count += 1;
    else db.aiUsage.push({ userId: user.id, date: today, count: 1 });

    let thread = threadId ? db.threads.find((t) => t.id === threadId && t.userId === user.id) : undefined;
    if (!thread) {
      thread = {
        id: nid("thr"),
        userId: user.id,
        title: text.slice(0, 48),
        messages: [],
        updatedAt: nowIso(),
      };
      db.threads.unshift(thread);
    }
    thread.messages.push({ id: nid("msg"), role: "user", content: text, at: nowIso() });
    const reply = await answerQuestion(db, user, text);
    thread.messages.push({ id: nid("msg"), role: "assistant", content: reply, at: nowIso() });
    thread.updatedAt = nowIso();
    revalidatePath("/student/assistant");
    return { threadId: thread.id, reply };
  });
}

export async function generateQuizFromMaterial(materialId: string, courseId: string) {
  const { user } = await requireRole(["teacher", "admin"]);
  return writeDb((db) => {
    const mat = db.materials.find((m) => m.id === materialId);
    if (!mat) return { error: "Material not found." };
    if (user.role === "teacher" && !teacherCourseIds(db, user.id).includes(courseId)) {
      return { error: "Not your course." };
    }
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) return { error: "Course missing." };
    const generated = generateQuestionsFromMaterial(mat, course.subjectId, 4);
    const ids: string[] = [];
    generated.forEach((g) => {
      const id = nid("q");
      ids.push(id);
      db.questions.push({
        id,
        quizId: null,
        inBank: true,
        type: g.type,
        prompt: g.prompt,
        options: g.options,
        correct: g.correct,
        explanation: g.explanation,
        topic: g.topic,
        difficulty: g.difficulty,
        points: g.difficulty === "hard" ? 3 : 2,
        subjectId: g.subjectId,
      });
    });
    const quiz = {
      id: nid("quiz"),
      courseId,
      title: `Generated from: ${mat.title}`,
      description: "AI draft. Review every item before publishing.",
      mode: "practice" as const,
      timeLimitMin: null,
      published: false,
      resultsReleased: true,
      questionIds: ids,
      createdBy: user.id,
      createdAt: nowIso(),
      pendingReview: true,
    };
    db.quizzes.push(quiz);
    revalidatePath("/teacher/quizzes");
    revalidatePath("/admin/quizzes");
    return { quizId: quiz.id, count: ids.length };
  });
}

export async function generatePractice(topic: string, difficulty: "easy" | "medium" | "hard") {
  const { user } = await requireRole(["student"]);
  const db = await readDb((d) => d);
  const courseIds = studentCourseIds(db, user.id);
  const subjectIds = db.courses.filter((c) => courseIds.includes(c.id)).map((c) => c.subjectId);
  const pool = db.questions.filter(
    (q) =>
      q.inBank &&
      subjectIds.includes(q.subjectId) &&
      (!topic || q.topic.toLowerCase().includes(topic.toLowerCase())) &&
      (!difficulty || q.difficulty === difficulty),
  );
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 5);
  if (!shuffled.length) {
    const fallback = db.questions.filter((q) => q.inBank && subjectIds.includes(q.subjectId)).slice(0, 5);
    return fallback.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      options: q.options,
      topic: q.topic,
      difficulty: q.difficulty,
      type: q.type,
    }));
  }
  return shuffled.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: q.options,
    topic: q.topic,
    difficulty: q.difficulty,
    type: q.type,
  }));
}
