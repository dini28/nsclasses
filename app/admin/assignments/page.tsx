import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { DataTable } from "@/components/data-table";
import { AssignmentForm } from "@/components/teacher-forms";

export default async function AdminAssignments() {
  await requireRole(["admin"]);
  const { assignments, courses } = await readDb((db) => ({
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
    assignments: db.assignments.map((a) => {
      const course = byId(db.courses, a.courseId)?.title ?? "";
      return {
        id: a.id,
        searchText: `${a.title} ${course}`,
        cells: [a.title, course, fmtDateTime(a.dueAt), a.published ? "Published" : "Draft"],
      };
    }),
  }));
  return (
    <div>
      <PageHeader title="Assignments" description="Create work across all courses." />
      <div className="mb-8 grid gap-8 lg:grid-cols-2">
        <Panel>
          <AssignmentForm courses={courses} />
        </Panel>
      </div>
      <DataTable
        searchable
        headers={[
          { key: "title", label: "Title" },
          { key: "course", label: "Course" },
          { key: "due", label: "Due" },
          { key: "pub", label: "Status" },
        ]}
        rows={assignments}
      />
    </div>
  );
}
