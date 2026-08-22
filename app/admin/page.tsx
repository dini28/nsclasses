import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { adminDashboard } from "@/lib/queries";
import { ButtonLink, EmptyState, PageHeader, Panel, Stat } from "@/components/ui";

export default async function AdminHome() {
  await requireRole(["admin"]);
  const d = await readDb(adminDashboard);
  const ungraded = d.submitted - d.graded;

  return (
    <div>
      <PageHeader title="Home" description="Students who need a look, then the academy totals." />

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Panel>
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <h2 className="font-semibold">Needs attention</h2>
            <Link href="/admin/students" className="text-sm text-accent hover:underline">
              Students
            </Link>
          </div>
          {!d.atRisk.length ? (
            <EmptyState
              compact
              title="No one flagged"
              body="Students with low attendance or quiz averages appear here."
              action={<ButtonLink href="/admin/analytics" variant="secondary">Analytics</ButtonLink>}
            />
          ) : (
            <ul className="space-y-2 text-sm">
              {d.atRisk.map((x) => (
                <li key={x.student.id} className="flex justify-between gap-3">
                  <Link href={`/admin/students/${x.student.id}`} className="font-medium hover:text-primary">
                    {x.student.name}
                  </Link>
                  <span className="text-muted font-mono tabular shrink-0">
                    att {x.attendance}% · avg {Math.round(x.avg)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <h2 className="font-semibold mb-4">Work backlog</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Ungraded submissions</dt>
              <dd className="font-mono tabular font-medium">{ungraded}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Graded / received</dt>
              <dd className="font-mono tabular">
                {d.graded}/{d.submitted}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Enrolments</dt>
              <dd className="font-mono tabular">{d.enrollments}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink href="/admin/submissions" variant="secondary">
              Submissions
            </ButtonLink>
            <ButtonLink href="/admin/analytics" variant="secondary">
              Analytics
            </ButtonLink>
          </div>
        </Panel>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Active students" value={String(d.activeStudents)} hint={`${d.studentCount} total`} />
        <Stat label="Teachers" value={String(d.teacherCount)} hint="Faculty accounts" />
        <Stat label="Courses" value={String(d.courseCount)} hint="Published and draft" />
        <Stat label="Attendance" value={`${d.attendancePct}%`} hint="Academy-wide" />
      </div>
    </div>
  );
}
