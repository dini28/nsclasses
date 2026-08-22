import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { courseView } from "@/lib/queries";
import { teacherCourseIds } from "@/lib/rbac";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";

export default async function TeacherClasses() {
  const { user } = await requireRole(["teacher"]);
  const classes = await readDb((db) => teacherCourseIds(db, user.id).map((id) => courseView(db, id)!));
  return (
    <div>
      <PageHeader title="My courses" description="Courses you teach. Open a roster to see attendance and marks." />
      {!classes.length ? (
        <EmptyState
          title="No courses assigned"
          body="An admin assigns you to courses before rosters and attendance appear here."
          action={<ButtonLink href="/teacher/assignments" variant="secondary">Assignments</ButtonLink>}
        />
      ) : (
        <ul className="grid sm:grid-cols-2 gap-4">
          {classes.map((c) => (
            <li key={c.id} className="rounded-[10px] border border-line p-4">
              <h2 className="font-semibold">{c.title}</h2>
              <p className="text-sm text-muted">
                {c.scheduleLabel} · {c.enrolled} students
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                <Link href={`/teacher/students?course=${c.id}`} className="text-accent hover:underline">
                  Roster
                </Link>
                <Link href="/teacher/attendance" className="text-accent hover:underline">
                  Attendance
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
