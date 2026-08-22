import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { studentCourseIds } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { assignmentLabel, fmtDateTime, urgency } from "@/lib/format";
import { Badge, ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { DataTable } from "@/components/data-table";

export default async function StudentAssignments() {
  const { user } = await requireRole(["student"]);
  const rows = await readDb((db) => {
    const ids = studentCourseIds(db, user.id);
    return db.assignments
      .filter((a) => a.published && ids.includes(a.courseId))
      .map((a) => {
        const sub = db.submissions.find((s) => s.assignmentId === a.id && s.studentId === user.id);
        const status = assignmentLabel(sub?.status ?? "not_started", sub?.late);
        const raw = sub?.status ?? "not_started";
        const course = byId(db.courses, a.courseId)?.title ?? "";
        const tone =
          urgency(a.dueAt) === "overdue" && raw !== "graded" ? "danger" : raw === "graded" ? "success" : "neutral";
        const marks = sub?.grade != null ? `${sub.grade} / ${a.maxMarks}` : "–";
        return {
          id: a.id,
          searchText: `${a.title} ${course} ${status}`,
          sortValues: { title: a.title, course, due: a.dueAt },
          cells: [
            <Link key="t" href={`/student/assignments/${a.id}`} className="font-medium hover:text-primary">
              {a.title}
            </Link>,
            course,
            <span key="d" className="font-mono tabular">
              {fmtDateTime(a.dueAt)}
            </span>,
            <Badge key="s" tone={tone}>
              {status}
            </Badge>,
            <span key="g" className="font-mono tabular">
              {marks}
            </span>,
          ],
          mobile: (
            <div className="space-y-2">
              <Link href={`/student/assignments/${a.id}`} className="font-medium hover:text-primary block">
                {a.title}
              </Link>
              <p className="text-sm text-muted">{course}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-sm font-mono tabular text-muted">{fmtDateTime(a.dueAt)}</span>
                <Badge tone={tone}>{status}</Badge>
              </div>
              <p className="text-sm font-mono tabular">Marks {marks}</p>
            </div>
          ),
        };
      });
  });
  return (
    <div>
      <PageHeader title="Assignments" description="Due dates, status, and marks once graded." />
      {!rows.length ? (
        <EmptyState
          title="No assignments"
          body="When a teacher publishes work for your courses it appears here."
          action={<ButtonLink href="/student/courses" variant="secondary">View courses</ButtonLink>}
        />
      ) : (
        <DataTable
          searchable
          defaultSort="due"
          headers={[
            { key: "title", label: "Assignment", sortable: true },
            { key: "course", label: "Course", sortable: true },
            { key: "due", label: "Due", sortable: true },
            { key: "status", label: "Status" },
            { key: "grade", label: "Marks" },
          ]}
          rows={rows}
        />
      )}
    </div>
  );
}
