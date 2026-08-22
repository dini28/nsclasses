import type { DB, Material, User } from "./types";
import { studentCourseIds } from "./rbac";
import { studentProgress } from "./queries";

function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function scoreDoc(query: string, doc: string) {
  const q = new Set(tokens(query));
  const d = tokens(doc);
  if (!q.size || !d.length) return 0;
  let n = 0;
  d.forEach((w) => {
    if (q.has(w)) n += 1;
  });
  return n / Math.sqrt(d.length);
}

export function retrieveContext(db: DB, student: User, question: string) {
  const courseIds = studentCourseIds(db, student.id);
  const courses = db.courses.filter((c) => courseIds.includes(c.id));
  const mats = db.materials.filter((m) => courseIds.includes(m.courseId));
  const ranked = mats
    .map((m) => ({ m, s: scoreDoc(question, `${m.title} ${m.tags.join(" ")} ${m.body}`) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .filter((x) => x.s > 0);
  const progress = studentProgress(db, student.id);
  return { courses, ranked: ranked.map((x) => x.m), progress };
}

function localAnswer(db: DB, student: User, question: string) {
  const { courses, ranked, progress } = retrieveContext(db, student, question);
  const enrolled = courses.map((c) => c.title).join(", ") || "no courses yet";
  const q = question.toLowerCase();

  if (/what should i study|next|weak|recommend/.test(q)) {
    const gap = progress.byTopic[0];
    return gap
      ? `From your quiz map, ${gap.topic} is the thin spot (${gap.pct}%). ${progress.summary} You are enrolled in ${enrolled}.`
      : `You are enrolled in ${enrolled}. ${progress.summary}`;
  }

  if (/feedback|grade|why did i/.test(q)) {
    const last = db.submissions
      .filter((s) => s.studentId === student.id && s.feedback)
      .sort((a, b) => (b.gradedAt ?? "").localeCompare(a.gradedAt ?? ""))[0];
    if (last) {
      const asg = db.assignments.find((a) => a.id === last.assignmentId);
      return `On ${asg?.title ?? "the last graded piece"} you scored ${last.grade}. The written note was: "${last.feedback}" That is the place to revise, not a general reread of the chapter.`;
    }
  }

  if (ranked.length) {
    const chunks = ranked.map((m) => {
      const course = courses.find((c) => c.id === m.courseId);
      const excerpt = m.body.split("\n").filter((l) => l.trim() && !l.startsWith("#")).slice(0, 8).join(" ");
      return `From ${course?.title ?? "notes"} · ${m.title}: ${excerpt}`;
    });
    return `${chunks.join("\n\n")}\n\nI am answering from your NS Academy notes, not the open web. If this misses the exact numerical, open the note itself from Notes.`;
  }

  if (!courses.length) {
    return "You are not enrolled in a course yet. Ask the desk to place you in a batch; until then I have no notes to ground an answer.";
  }

  return `I could not find a matching passage in your notes for ${enrolled}. Try naming the topic as it appears in class (for example "rolling without slipping" or "first-order half-life"). ${progress.summary}`;
}

export async function answerQuestion(db: DB, student: User, question: string) {
  const key = process.env.OPENAI_API_KEY;
  const { courses, ranked, progress } = retrieveContext(db, student, question);
  if (!key) return localAnswer(db, student, question);

  const notes = ranked
    .map((m) => `### ${m.title}\n${m.body.slice(0, 1800)}`)
    .join("\n\n");
  const sys = `${db.settings.aiSystemPrompt}\nEnrolled: ${courses.map((c) => c.title).join(", ")}\nProgress: ${progress.summary}\nAllowed topics: ${db.settings.aiAllowedTopics.join(", ")}`;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          { role: "system", content: sys },
          { role: "user", content: `Notes:\n${notes || "(none retrieved)"}\n\nQuestion: ${question}` },
        ],
      }),
    });
    if (!res.ok) return localAnswer(db, student, question);
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return json.choices?.[0]?.message?.content?.trim() || localAnswer(db, student, question);
  } catch {
    return localAnswer(db, student, question);
  }
}

export function generateQuestionsFromMaterial(material: Material, subjectId: string, count = 4) {
  const sentences = material.body
    .split(/[.\n]/)
    .map((s) => s.replace(/[#*_]/g, "").trim())
    .filter((s) => s.length > 40 && s.length < 220);
  const picks = sentences.slice(0, count);
  return picks.map((sentence, i) => {
    const words = sentence.split(" ").filter((w) => w.length > 4);
    const key = words[Math.min(3, words.length - 1)] ?? "term";
    const prompt = `According to ${material.title}, which statement is accurate?`;
    const correct = sentence.slice(0, 140);
    const distractors = [
      sentence.replace(key, "energy") || "This quantity is always conserved without conditions.",
      "The relationship only holds in a vacuum and never in class problems.",
      "The statement is true only for ideal gases at STP.",
    ];
    const options = [correct, ...distractors.slice(0, 3)];
    const shuffle = options
      .map((o, idx) => ({ o, idx, r: (i + idx) % 4 }))
      .sort((a, b) => a.r - b.r);
    const correctIndex = shuffle.findIndex((x) => x.idx === 0);
    return {
      prompt,
      options: shuffle.map((x) => x.o),
      correct: [correctIndex],
      explanation: `From ${material.title}: ${sentence}`,
      topic: material.tags[0] ?? "notes",
      difficulty: (i % 3 === 0 ? "easy" : i % 3 === 1 ? "medium" : "hard") as "easy" | "medium" | "hard",
      subjectId,
      type: "single" as const,
    };
  });
}
