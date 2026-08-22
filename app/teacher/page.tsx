import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherDashboard } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { ButtonLink, EmptyState, PageHeader, Panel, Stat } from "@/components/ui";

export default async function TeacherHome() {
  const { user } = await requireRole(["teacher"]);
  const data = await readDb((db) => teacherDashboard(db, user.id));
  return (
    <div>
      <PageHeader
        title={`Faculty desk, ${user.name.split(" ")[0]}`}
        description="Mark submissions first, then today’s sessions."
      />

      <Panel className="mb-8">
        <div className="flex items-baseline justify-between gap-3 mb-4">
          <h2 className="font-semibold">Grading queue</h2>
          <Link href="/teacher/grading" className="text-sm text-accent hover:underline">
            Open grading
          </Link>
        </div>
        {!data.queue.length ? (
          <EmptyState
            compact
            title="Queue is clear"
            body="When students submit work for your courses, unmarked items appear here."
            action={
              <>
                <ButtonLink href="/teacher/assignments" variant="secondary">
                  Assignments
                </ButtonLink>
                <ButtonLink href="/teacher/attendance" variant="secondary">
                  Attendance
                </ButtonLink>
              </>
            }
          />
        ) : (
          <ul className="space-y-3">
            {data.queue.slice(0, 8).map((q) => (
              <li key={q.submission.id} className="flex flex-wrap items-start justify-between gap-2 text-sm border-b border-line pb-3 last:border-b-0 last:pb-0">
                <div className="min-w-0">
                  <Link href={`/teacher/grading/${q.submission.id}`} className="font-medium hover:text-primary">
                    {q.student?.name} · {q.assignment?.title}
                  </Link>
                  <p className="text-muted">
                    {q.course?.title}
                    {q.submission.submittedAt ? ` · submitted ${fmtDateTime(q.submission.submittedAt)}` : ""}
                  </p>
                </div>
                <Link href={`/teacher/grading/${q.submission.id}`} className="text-accent shrink-0">
                  Mark
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Stat label="Courses" value={String(data.classes.length)} hint="This term" />
        <Stat label="To mark" value={String(data.queue.length)} hint="Ungraded submissions" />
        <Stat label="Today" value={String(data.today.length)} hint="Sessions" />
      </div>

      <Panel>
        <div className="flex items-baseline justify-between gap-3 mb-4">
          <h2 className="font-semibold">Today’s sessions</h2>
          <Link href="/teacher/attendance" className="text-sm text-accent hover:underline">
            Attendance
          </Link>
        </div>
        {!data.today.length ? (
          <EmptyState
            compact
            title="No sessions today"
            body="When the schedule lists a session for your courses, it shows here with a link to mark attendance."
            action={<ButtonLink href="/teacher/classes" variant="secondary">My courses</ButtonLink>}
          />
        ) : (
          <ul className="space-y-3 text-sm">
            {data.today.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-muted">
                    {s.course?.title} · {fmtDateTime(s.startsAt)}
                  </p>
                </div>
                <Link
                  href={`/teacher/attendance?session=${s.id}`}
                  className="text-sm font-medium text-accent hover:underline"
                >
                  Mark attendance
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
