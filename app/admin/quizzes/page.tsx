import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { quizModeLabel } from "@/lib/format";
import { PageHeader, Panel, Button } from "@/components/ui";
import { QuizBuilder } from "@/components/teacher-forms";
import { approveGeneratedQuiz, releaseQuizResults } from "@/lib/actions-teacher";

export default async function AdminQuizzes() {
  await requireRole(["admin"]);
  const { quizzes, courses, questions } = await readDb((db) => ({
    quizzes: db.quizzes,
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
    questions: db.questions.filter((q) => q.inBank).map((q) => ({ id: q.id, prompt: q.prompt })),
  }));
  return (
    <div>
      <PageHeader title="Quizzes" description="Modes, timing, scoring, and visibility." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <QuizBuilder courses={courses} questions={questions} />
        </Panel>
        <ul className="space-y-3">
          {quizzes.map((q) => (
            <li key={q.id} className="rounded-[10px] border border-line p-4 space-y-2">
              <p className="font-medium">{q.title}</p>
              <p className="text-sm text-muted">
                {quizModeLabel(q.mode)} {q.pendingReview ? "· review" : q.published ? "· live" : "· draft"}
              </p>
              <Link href={`/admin/quizzes/${q.id}`} className="text-sm text-accent">
                Attempts
              </Link>
              {q.pendingReview ? (
                <form action={approveGeneratedQuiz.bind(null, q.id)}>
                  <Button type="submit" variant="secondary">Approve</Button>
                </form>
              ) : null}
              {q.mode === "graded" && !q.resultsReleased ? (
                <form action={releaseQuizResults.bind(null, q.id)}>
                  <Button type="submit" variant="secondary">Release results</Button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
