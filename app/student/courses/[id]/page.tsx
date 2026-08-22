import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { courseView } from "@/lib/queries";
import { canSeeCourse } from "@/lib/rbac";
import { Badge, ButtonLink, EmptyState, PageHeader, Panel } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";

export default async function StudentCourseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, session } = await requireRole(["student"]);
  const data = await readDb((db) => {
    if (!canSeeCourse(db, user.id, session.role, id)) return null;
    const course = courseView(db, id);
    if (!course) return null;
    return {
      course,
      sessions: db.sessions.filter((s) => s.courseId === id).sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
      materials: db.materials.filter((m) => m.courseId === id),
      assignments: db.assignments.filter((a) => a.courseId === id && a.published),
      quizzes: db.quizzes.filter((q) => q.courseId === id && q.published && !q.pendingReview),
    };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader
        title={data.course.title}
        description={`${data.course.subject?.name} · ${data.course.teacher?.name} · ${data.course.scheduleLabel}`}
      />
      <p className="text-muted max-w-[65ch] mb-8">{data.course.description}</p>
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel>
          <h2 className="font-semibold mb-3">Schedule</h2>
          {!data.sessions.length ? (
            <EmptyState compact title="No sessions listed" body="The term calendar for this course is empty." />
          ) : (
            <ul className="space-y-2 text-sm">
              {data.sessions.map((s) => (
                <li key={s.id} className="flex justify-between gap-3">
                  <span>{s.title}</span>
                  <span className="text-muted font-mono tabular">{fmtDateTime(s.startsAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <h2 className="font-semibold mb-3">Notes</h2>
          {!data.materials.length ? (
            <EmptyState
              compact
              title="No notes yet"
              body="Teachers upload notes for this course here."
              action={<ButtonLink href="/student/notes" variant="secondary">All notes</ButtonLink>}
            />
          ) : (
            <ul className="space-y-2 text-sm">
              {data.materials.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <Link href="/student/notes" className="hover:text-primary">
                    {m.title}
                  </Link>
                  <Badge tone="neutral">{m.type}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <h2 className="font-semibold mb-3">Assignments</h2>
          {!data.assignments.length ? (
            <EmptyState
              compact
              title="No assignments"
              body="Published work for this course will list here."
              action={<ButtonLink href="/student/assignments" variant="secondary">Assignments</ButtonLink>}
            />
          ) : (
            <ul className="space-y-2 text-sm">
              {data.assignments.map((a) => (
                <li key={a.id}>
                  <Link href={`/student/assignments/${a.id}`} className="hover:text-primary">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <h2 className="font-semibold mb-3">Quizzes</h2>
          {!data.quizzes.length ? (
            <EmptyState
              compact
              title="No quizzes"
              body="Published quizzes for this course will list here."
              action={<ButtonLink href="/student/quizzes" variant="secondary">Quizzes</ButtonLink>}
            />
          ) : (
            <ul className="space-y-2 text-sm">
              {data.quizzes.map((q) => (
                <li key={q.id}>
                  <Link href={`/student/quizzes/${q.id}`} className="hover:text-primary">
                    {q.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
