import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { insightsForTeacher } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { DataTable } from "@/components/data-table";
import { BarChart } from "@/components/charts";

export default async function TeacherStudents({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const { course } = await searchParams;
  const { user } = await requireRole(["teacher"]);
  const rows = await readDb((db) => insightsForTeacher(db, user.id));
  const filtered = course
    ? await readDb((db) => {
        const ids = new Set(db.enrollments.filter((e) => e.courseId === course).map((e) => e.studentId));
        return rows.filter((r) => ids.has(r.student.id));
      })
    : rows;
  return (
    <div>
      <PageHeader title="Students" description="Attendance and average marks for your roster." />
      <div className="mb-8">
        <BarChart
          label="Average scores"
          items={filtered.filter((r) => r.avg != null).map((r) => ({ label: r.student.name.split(" ")[0], value: r.avg ?? 0 }))}
        />
      </div>
      <DataTable
        searchable
        headers={[
          { key: "name", label: "Name", sortable: true },
          { key: "att", label: "Attendance" },
          { key: "avg", label: "Avg" },
          { key: "sub", label: "Submissions" },
        ]}
        rows={filtered.map((r) => ({
          id: r.student.id,
          searchText: r.student.name,
          sortValues: { name: r.student.name },
          cells: [r.student.name, `${r.attendance}%`, r.avg == null ? "–" : `${r.avg}`, r.submitted],
        }))}
      />
    </div>
  );
}
