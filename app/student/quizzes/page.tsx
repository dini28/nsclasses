import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { studentCourseIds } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { quizModeLabel } from "@/lib/format";
import { Badge, EmptyState, PageHeader } from "@/components/ui";

export default async function QuizzesPage() {
  const { user } = await requireRole(["student"]);
  const rows = await readDb((db) => {
    const ids = studentCourseIds(db, user.id);
    return db.quizzes
      .filter((q) => q.published && !q.pendingReview && ids.includes(q.courseId))
      .map((q) => ({
        quiz: q,
        course: byId(db.courses, q.courseId),
        attempts: db.attempts.filter((a) => a.quizId === q.id && a.studentId === user.id && a.submittedAt),
      }));
  });
  return (
    <div>
      <PageHeader title="Quizzes" description="Practice, timed, graded, and adaptive modes." />
      {!rows.length ? (
        <EmptyState title="No quizzes published" body="When a teacher publishes a quiz for your course it will show here." />
      ) : (
        <ul className="space-y-3">
          {rows.map(({ quiz, course, attempts }) => (
            <li key={quiz.id} className="rounded-[10px] border border-line p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <Link href={`/student/quizzes/${quiz.id}`} className="font-semibold hover:text-primary">
                  {quiz.title}
                </Link>
                <p className="text-sm text-muted">{course?.title} · {attempts.length} attempt{attempts.length === 1 ? "" : "s"}</p>
              </div>
              <Badge tone="accent">{quizModeLabel(quiz.mode)}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
