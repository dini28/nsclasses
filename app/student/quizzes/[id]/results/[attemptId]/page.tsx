import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { PageHeader, Panel, Notice } from "@/components/ui";

export default async function QuizResultsPage({
  params,
}: {
  params: Promise<{ id: string; attemptId: string }>;
}) {
  const { id, attemptId } = await params;
  const { user } = await requireRole(["student"]);
  const data = await readDb((db) => {
    const quiz = byId(db.quizzes, id);
    const attempt = db.attempts.find((a) => a.id === attemptId && a.studentId === user.id && a.quizId === id);
    if (!quiz || !attempt) return null;
    const questions = quiz.questionIds.map((qid) => byId(db.questions, qid)!).filter(Boolean);
    return { quiz, attempt, questions };
  });
  if (!data) notFound();
  const held = data.quiz.mode === "graded" && !data.quiz.resultsReleased;
  return (
    <div>
      <PageHeader
        title={held ? "Submitted" : "Results"}
        description={
          held
            ? "Your teacher has not released scores yet."
            : data.quiz.mode === "practice"
              ? "Practice is unscored. Review explanations below."
              : `Score ${data.attempt.score ?? "–"} / ${data.attempt.maxScore}`
        }
      />
      {held ? (
        <Notice tone="info">You used your single attempt. Come back when results are released.</Notice>
      ) : (
        <div className="space-y-4">
          {data.questions.map((q, i) => {
            const ans = data.attempt.answers.find((a) => a.questionId === q.id);
            const ok =
              !!ans &&
              ans.selected.length === q.correct.length &&
              ans.selected.every((x) => q.correct.includes(x));
            return (
              <Panel key={q.id}>
                <p className="text-sm text-muted">Question {i + 1}</p>
                <h2 className="font-semibold mt-1">{q.prompt}</h2>
                <ul className="mt-3 space-y-1 text-sm">
                  {q.options.map((o, idx) => (
                    <li
                      key={idx}
                      className={
                        q.correct.includes(idx)
                          ? "text-success"
                          : ans?.selected.includes(idx)
                            ? "text-danger"
                            : ""
                      }
                    >
                      {o}
                      {q.correct.includes(idx) ? " (correct)" : ans?.selected.includes(idx) ? " (your answer)" : ""}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted">{ok ? "Correct. " : "Incorrect. "}{q.explanation}</p>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
