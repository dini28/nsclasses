import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { canSeeCourse } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { quizModeLabel, fmtDateTime, attemptStatusLabel } from "@/lib/format";
import { Badge, ButtonLink, PageHeader, Panel } from "@/components/ui";
import { StartQuiz } from "@/components/start-quiz";

export default async function QuizDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, session } = await requireRole(["student"]);
  const data = await readDb((db) => {
    const quiz = byId(db.quizzes, id);
    if (!quiz || !quiz.published || quiz.pendingReview) return null;
    if (!canSeeCourse(db, user.id, session.role, quiz.courseId)) return null;
    return {
      quiz,
      course: byId(db.courses, quiz.courseId),
      attempts: db.attempts.filter((a) => a.quizId === id && a.studentId === user.id).sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    };
  });
  if (!data) notFound();
  const blocked = data.quiz.mode === "graded" && data.attempts.some((a) => a.submittedAt);
  return (
    <div>
      <PageHeader
        title={data.quiz.title}
        description={data.course?.title}
        actions={<Badge>{quizModeLabel(data.quiz.mode)}</Badge>}
      />
      <p className="text-muted max-w-[65ch] mb-6">{data.quiz.description}</p>
      {data.quiz.timeLimitMin ? <p className="text-sm mb-6">Time limit: {data.quiz.timeLimitMin} minutes. The quiz auto-submits when time runs out.</p> : null}
      {blocked ? (
        <p className="text-sm mb-4">This quiz allows one attempt.</p>
      ) : (
        <StartQuiz quizId={data.quiz.id} />
      )}
      <Panel className="mt-8">
        <h2 className="font-semibold mb-3">Attempt history</h2>
        {!data.attempts.length ? (
          <p className="text-sm text-muted">No attempts yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {data.attempts.map((a) => (
              <li key={a.id} className="flex justify-between">
                <span>{fmtDateTime(a.startedAt)} · {attemptStatusLabel(a.status)}</span>
                {a.submittedAt ? (
                  <Link href={`/student/quizzes/${data.quiz.id}/results/${a.id}`} className="text-accent">
                    {data.quiz.mode === "practice"
                      ? "Review"
                      : data.quiz.mode === "graded" && !data.quiz.resultsReleased
                        ? "Submitted"
                        : `${a.score ?? "–"} / ${a.maxScore}`}
                  </Link>
                ) : (
                  <Link href={`/student/quizzes/${data.quiz.id}/attempt?aid=${a.id}`} className="text-accent">
                    Continue
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
