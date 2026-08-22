import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { adminDashboard } from "@/lib/queries";
import { PageHeader, Panel, Stat } from "@/components/ui";
import { BarChart } from "@/components/charts";
import { ExportButtons } from "@/components/export-buttons";
import { percent } from "@/lib/format";

export default async function AdminAnalytics() {
  await requireRole(["admin"]);
  const data = await readDb((db) => {
    const dash = adminDashboard(db);
    const byCourse = db.courses.map((c) => {
      const enrolled = db.enrollments.filter((e) => e.courseId === c.id).length;
      const asgs = db.assignments.filter((a) => a.courseId === c.id);
      const subs = db.submissions.filter((s) => asgs.some((a) => a.id === s.assignmentId));
      const attSessions = db.sessions.filter((s) => s.courseId === c.id).map((s) => s.id);
      const att = db.attendance.filter((a) => attSessions.includes(a.sessionId));
      const present = att.filter((a) => a.status === "present" || a.status === "late").length;
      return {
        title: c.title,
        short: c.title.replace("Class 12 ", ""),
        enrolled,
        submissionRate: percent(subs.length, Math.max(asgs.length * enrolled, 1)),
        attendance: percent(present, att.length),
      };
    });
    const rows = byCourse.map((c) => [c.title, String(c.enrolled), String(c.submissionRate), String(c.attendance)]);
    return { dash, byCourse, rows };
  });
  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Course-level enrolment, submission rate, and attendance — distinct from the home overview."
        actions={
          <ExportButtons
            filename="ns-academy-analytics"
            headers={["Course", "Enrolled", "Submission %", "Attendance %"]}
            rows={data.rows}
          />
        }
      />

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Panel>
          <BarChart
            label="Attendance by course (%)"
            items={data.byCourse.map((c) => ({ label: c.short, value: c.attendance }))}
          />
        </Panel>
        <Panel>
          <BarChart
            label="Submission rate by course (%)"
            items={data.byCourse.map((c) => ({ label: c.short, value: c.submissionRate }))}
          />
        </Panel>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Stat label="Avg quiz" value={`${data.dash.avgScore}%`} hint="Across submitted attempts" />
        <Stat label="Academy attendance" value={`${data.dash.attendancePct}%`} hint="All marked sessions" />
        <Stat label="At risk" value={String(data.dash.atRisk.length)} hint="Low attendance or scores" />
      </div>

      <Panel>
        <div className="flex items-baseline justify-between gap-3 mb-4">
          <h2 className="font-semibold">At-risk detail</h2>
          <Link href="/admin/students" className="text-sm text-accent hover:underline">
            Students
          </Link>
        </div>
        {!data.dash.atRisk.length ? (
          <p className="text-sm text-muted">No students currently flagged.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {data.dash.atRisk.map((x) => (
              <li key={x.student.id} className="flex justify-between gap-3">
                <Link href={`/admin/students/${x.student.id}`} className="font-medium hover:text-primary">
                  {x.student.name}
                </Link>
                <span className="font-mono tabular text-muted">
                  att {x.attendance}% · avg {Math.round(x.avg)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
