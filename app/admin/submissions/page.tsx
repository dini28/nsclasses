import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { assignmentLabel } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { DataTable } from "@/components/data-table";

export default async function AdminSubmissions() {
  await requireRole(["admin"]);
  const rows = await readDb((db) =>
    db.submissions.map((s) => {
      const asg = byId(db.assignments, s.assignmentId);
      const student = byId(db.users, s.studentId)?.name ?? "";
      const assignment = asg?.title ?? "";
      const status = assignmentLabel(s.status, s.late);
      return {
        id: s.id,
        searchText: `${student} ${assignment} ${status}`,
        sortValues: { student },
        cells: [
          student,
          assignment,
          status,
          s.grade == null ? "–" : `${s.grade}/${asg?.maxMarks ?? 0}`,
          <Link key="o" href={`/admin/submissions/${s.id}`} className="text-sm text-accent">
            Open
          </Link>,
        ],
      };
    }),
  );
  return (
    <div>
      <PageHeader title="Submissions" description="Review any work. Override grades from the review screen." />
      <DataTable
        searchable
        headers={[
          { key: "student", label: "Student", sortable: true },
          { key: "asg", label: "Assignment" },
          { key: "status", label: "Status" },
          { key: "grade", label: "Grade" },
          { key: "open", label: "" },
        ]}
        rows={rows}
      />
    </div>
  );
}
