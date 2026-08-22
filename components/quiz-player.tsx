"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAttemptProgress, submitAttempt } from "@/lib/actions-student";
import { Button, Notice, Badge } from "./ui";
import type { Question, Quiz } from "@/lib/types";

export function QuizPlayer({
  quiz,
  questions,
  attemptId,
  initial,
}: {
  quiz: Quiz;
  questions: Question[];
  attemptId: string;
  initial: { questionId: string; selected: number[] }[];
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [remaining, setRemaining] = useState(
    quiz.timeLimitMin ? quiz.timeLimitMin * 60 : null,
  );
  const [flash, setFlash] = useState<"ok" | "bad" | null>(null);

  const ordered = useMemo(() => {
    if (quiz.mode !== "adaptive") return questions;
    const easy = questions.filter((q) => q.difficulty === "easy");
    const med = questions.filter((q) => q.difficulty === "medium");
    const hard = questions.filter((q) => q.difficulty === "hard");
    const seq: Question[] = [];
    let lvl: Question["difficulty"] = "medium";
    for (let i = 0; i < Math.max(6, questions.length); i++) {
      const pool: Question[] = lvl === "easy" ? easy : lvl === "hard" ? hard : med;
      const pick: Question = pool[i % Math.max(pool.length, 1)] ?? questions[i % questions.length];
      seq.push(pick);
      const ans = answers.find((a) => a.questionId === pick.id);
      if (ans) {
        const ok: boolean =
          ans.selected.length === pick.correct.length &&
          ans.selected.every((x: number) => pick.correct.includes(x));
        lvl = ok ? (lvl === "easy" ? "medium" : "hard") : lvl === "hard" ? "medium" : "easy";
      }
    }
    return seq.slice(0, 6);
  }, [quiz.mode, questions, answers]);

  const current = ordered[index];
  const selected = answers.find((a) => a.questionId === current?.id)?.selected ?? [];

  useEffect(() => {
    if (remaining == null) return;
    if (remaining <= 0) {
      start(async () => {
        await submitAttempt(attemptId, answers, true);
        router.push(`/student/quizzes/${quiz.id}/results/${attemptId}`);
      });
      return;
    }
    const t = setTimeout(() => setRemaining((r) => (r == null ? r : r - 1)), 1000);
    return () => clearTimeout(t);
  }, [remaining, answers, attemptId, quiz.id, router]);

  function toggle(i: number) {
    if (!current) return;
    const multi = current.type === "multi";
    const nextSel = multi
      ? selected.includes(i)
        ? selected.filter((x) => x !== i)
        : [...selected, i]
      : [i];
    const next = [...answers.filter((a) => a.questionId !== current.id), { questionId: current.id, selected: nextSel }];
    setAnswers(next);
    setFlash(null);
    start(() => saveAttemptProgress(attemptId, next));
    if (quiz.mode === "practice" && !multi) {
      const ok = nextSel.length === current.correct.length && nextSel.every((x) => current.correct.includes(x));
      setFlash(ok ? "ok" : "bad");
    }
  }

  async function finish() {
    setError("");
    const result = await submitAttempt(attemptId, answers, false);
    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }
    router.push(`/student/quizzes/${quiz.id}/results/${attemptId}`);
    router.refresh();
  }

  if (!current) return <Notice tone="error">No questions on this quiz.</Notice>;

  const mm = remaining != null ? Math.floor(remaining / 60) : 0;
  const ss = remaining != null ? remaining % 60 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Question {index + 1} of {ordered.length}
        </p>
        {remaining != null ? (
          <p className="font-mono tabular text-lg" aria-live="polite">
            {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
          </p>
        ) : (
          <Badge tone="neutral">Untimed</Badge>
        )}
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <h2 className="text-xl font-semibold">{current.prompt}</h2>
      <ul className="space-y-2">
        {current.options.map((opt, i) => {
          const on = selected.includes(i);
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => toggle(i)}
                className={`w-full text-left rounded-[8px] border px-4 py-3 text-sm ${on ? "border-primary bg-surface" : "border-line hover:bg-surface"}`}
              >
                {opt}
              </button>
            </li>
          );
        })}
      </ul>
      {quiz.mode === "practice" && flash ? (
        <Notice tone={flash === "ok" ? "ok" : "error"}>
          {flash === "ok" ? "Correct. " : "Not quite. "}
          {current.explanation}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" type="button" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
          Previous
        </Button>
        {index < ordered.length - 1 ? (
          <Button type="button" onClick={() => setIndex((i) => i + 1)}>
            Next
          </Button>
        ) : (
          <Button type="button" onClick={finish} disabled={pending}>
            {pending ? "Submitting…" : "Submit quiz"}
          </Button>
        )}
      </div>
    </div>
  );
}
