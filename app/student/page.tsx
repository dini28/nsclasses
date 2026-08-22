import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { studentDashboard } from "@/lib/queries";
import { Badge, ButtonLink, EmptyState, PageHeader, Panel, Stat } from "@/components/ui";
import { assignmentLabel, daysUntil, fmtDateTime, urgency } from "@/lib/format";

export default async function StudentHome() {
  const { user } = await requireRole(["student"]);
  const data = await readDb((db) => studentDashboard(db, user.id));
  const tone = (due: string) => {
    const u = urgency(due);
    return u === "overdue" || u === "soon" ? "danger" : u === "week" ? "warning" : "neutral";
  };

  const dueSorted = [...data.pending].sort((a, b) => a.assignment.dueAt.localeCompare(b.assignment.dueAt));
  const nextSession = data.upcoming[0];

  return (
    <div>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        description="What is due, what is next, and what needs a look."
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] mb-8">
        <Panel>
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <h2 className="font-semibold">Due now</h2>
            <Link href="/student/assignments" className="text-sm text-accent hover:underline">
              All assignments
            </Link>
          </div>
          {!dueSorted.length ? (
            <EmptyState
              compact
              title="Nothing due"
              body="When a teacher publishes work for your courses, it appears here with the due date."
              action={<ButtonLink href="/student/courses" variant="secondary">View courses</ButtonLink>}
            />
          ) : (
            <ul className="space-y-3">
              {dueSorted.slice(0, 6).map(({ assignment, submission, course }) => (
                <li key={assignment.id} className="flex flex-wrap items-start justify-between gap-2 text-sm">
                  <div className="min-w-0 flex-1">
                    <Link href={`/student/assignments/${assignment.id}`} className="font-medium hover:text-primary">
                      {assignment.title}
                    </Link>
                    <p className="text-muted">{course?.title}</p>
                    <p className="mt-1 text-muted">{assignmentLabel(submission?.status ?? "not_started", submission?.late)}</p>
                  </div>
                  <Badge tone={tone(assignment.dueAt) as "danger" | "warning" | "neutral"}>
                    {daysUntil(assignment.dueAt) < 0 ? "Overdue" : `${daysUntil(assignment.dueAt)}d`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <h2 className="font-semibold">Next session</h2>
            <Link href="/student/courses" className="text-sm text-accent hover:underline">
              Courses
            </Link>
          </div>
          {!nextSession ? (
            <EmptyState
              compact
              title="No sessions this week"
              body="Check your course pages for the term calendar."
              action={<ButtonLink href="/student/courses" variant="secondary">Open courses</ButtonLink>}
            />
          ) : (
            <div>
              <p className="text-lg font-semibold tracking-tight">{nextSession.title}</p>
              <p className="mt-1 text-sm text-muted">
                {nextSession.course?.title} · {nextSession.room}
              </p>
              <p className="mt-3 text-sm font-mono tabular text-ink">{fmtDateTime(nextSession.startsAt)}</p>
              {data.upcoming.length > 1 ? (
                <ul className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
                  {data.upcoming.slice(1, 4).map((s) => (
                    <li key={s.id} className="flex justify-between gap-3">
                      <span className="truncate">{s.title}</span>
                      <span className="text-muted font-mono tabular whitespace-nowrap">{fmtDateTime(s.startsAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Stat label="Attendance" value={`${data.attendancePct}%`} hint={`${data.attCount} sessions marked`} />
        <Stat label="Unread" value={String(data.unread.length)} hint="Notifications" />
        <Stat label="Open work" value={String(data.pending.length)} hint="Assignments to finish" />
        <Stat label="Sessions (7d)" value={String(data.upcoming.length)} hint="Upcoming" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel>
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <h2 className="font-semibold">Recent quiz scores</h2>
            <Link href="/student/quizzes" className="text-sm text-accent hover:underline">
              Quizzes
            </Link>
          </div>
          {!data.recentQuizzes.length ? (
            <EmptyState
              compact
              title="No quiz scores yet"
              body="Sit a published quiz to see scores here."
              action={<ButtonLink href="/student/quizzes" variant="secondary">Open quizzes</ButtonLink>}
            />
          ) : (
            <ul className="space-y-3 text-sm">
              {data.recentQuizzes.map(({ attempt, quiz }) => (
                <li key={attempt.id} className="flex justify-between gap-3">
                  <Link href={`/student/quizzes/${quiz?.id}`} className="hover:text-primary truncate">
                    {quiz?.title}
                  </Link>
                  <span className="tabular font-mono shrink-0">
                    {quiz?.mode === "practice"
                      ? "Practice"
                      : quiz?.mode === "graded" && !quiz.resultsReleased
                        ? "Held"
                        : `${attempt.score ?? "–"} / ${attempt.maxScore}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <h2 className="font-semibold">Announcements</h2>
            <Link href="/student/notifications" className="text-sm text-accent hover:underline">
              All notifications
            </Link>
          </div>
          {!data.announcements.length ? (
            <EmptyState compact title="No announcements yet" body="Academy and course notices will land here and in notifications." />
          ) : (
            <ul className="space-y-3 text-sm">
              {data.announcements.map((a) => (
                <li key={a.id}>
                  <Link href="/student/notifications" className="font-medium hover:text-primary">
                    {a.title}
                  </Link>
                  <p className="text-muted line-clamp-2">{a.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
