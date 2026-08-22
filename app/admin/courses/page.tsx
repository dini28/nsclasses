import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { courseView } from "@/lib/queries";
import { PageHeader, Panel } from "@/components/ui";
import { CourseForm } from "@/components/admin-forms";

export default async function AdminCourses() {
  await requireRole(["admin"]);
  const { courses, subjects, teachers, batches } = await readDb((db) => ({
    courses: db.courses.map((c) => courseView(db, c.id)!),
    subjects: db.subjects.map((s) => ({ id: s.id, name: s.name })),
    teachers: db.users.filter((u) => u.role === "teacher").map((t) => ({ id: t.id, name: t.name })),
    batches: db.batches.map((b) => ({ id: b.id, name: b.name })),
  }));
  return (
    <div>
      <PageHeader title="Courses" description="Create a course, then enrol students from Students." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <h2 className="font-semibold mb-3">New course</h2>
          <CourseForm subjects={subjects} teachers={teachers} batches={batches} />
        </Panel>
        <ul className="space-y-3">
          {courses.map((c) => (
            <li key={c.id} className="rounded-[10px] border border-line p-4">
              <p className="font-medium">{c.title}</p>
              <p className="text-sm text-muted">{c.teacher?.name} · {c.enrolled} enrolled</p>
              <Link href={`/admin/courses/${c.id}`} className="text-sm text-accent">
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
