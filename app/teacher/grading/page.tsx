import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherDashboard } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";

export default async function GradingQueue() {
  const { user } = await requireRole(["teacher"]);
  const { queue } = await readDb((db) => teacherDashboard(db, user.id));
  return (
    <div>
      <PageHeader title="Grading" description="Submissions without a mark." />
      {!queue.length ? (
        <EmptyState
          title="Nothing to mark"
          body="When students submit work for your courses, unmarked items appear here."
          action={<ButtonLink href="/teacher/assignments" variant="secondary">Assignments</ButtonLink>}
        />
      ) : (
        <ul className="space-y-3">
          {queue.map((q) => (
            <li key={q.submission.id} className="rounded-[10px] border border-line p-4 flex flex-wrap justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{q.student?.name}</p>
                <p className="text-sm text-muted">
                  {q.assignment?.title}
                  {q.course ? ` · ${q.course.title}` : ""}
                </p>
                {q.submission.submittedAt ? (
                  <p className="text-sm text-muted mt-1 font-mono tabular">
                    Submitted {fmtDateTime(q.submission.submittedAt)}
                  </p>
                ) : null}
              </div>
              <Link href={`/teacher/grading/${q.submission.id}`} className="text-sm font-medium text-accent self-start">
                Review
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
