import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { AssignmentForm } from "@/components/teacher-forms";

export default async function TeacherAssignments() {
  const { user } = await requireRole(["teacher"]);
  const { assignments, courses } = await readDb((db) => {
    const ids = teacherCourseIds(db, user.id);
    return {
      courses: db.courses.filter((c) => ids.includes(c.id)).map((c) => ({ id: c.id, title: c.title })),
      assignments: db.assignments.filter((a) => ids.includes(a.courseId)),
    };
  });
  return (
    <div>
      <PageHeader title="Assignments" description="Create, edit, and publish work for your courses." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <h2 className="font-semibold mb-4">New assignment</h2>
          <AssignmentForm courses={courses} />
        </Panel>
        <ul className="space-y-3">
          {assignments.map((a) => (
            <li key={a.id} className="rounded-[10px] border border-line p-4">
              <p className="font-medium">{a.title}</p>
              <p className="text-sm text-muted">Due {fmtDateTime(a.dueAt)} · {a.published ? "Published" : "Draft"}</p>
              <Link href={`/teacher/assignments/${a.id}`} className="text-sm text-accent">
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
