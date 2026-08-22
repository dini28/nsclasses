import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { CourseForm } from "@/components/admin-forms";

export default async function AdminCourseEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"]);
  const data = await readDb((db) => {
    const course = db.courses.find((c) => c.id === id);
    if (!course) return null;
    return {
      course,
      subjects: db.subjects.map((s) => ({ id: s.id, name: s.name })),
      teachers: db.users.filter((u) => u.role === "teacher").map((t) => ({ id: t.id, name: t.name })),
      batches: db.batches.map((b) => ({ id: b.id, name: b.name })),
    };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title="Edit course" description="Title, schedule, teacher, and publication." />
      <Panel className="max-w-xl">
        <CourseForm {...data} />
      </Panel>
    </div>
  );
}
