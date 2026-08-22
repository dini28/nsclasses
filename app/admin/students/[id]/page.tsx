import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { UserForm, UnenrollButton } from "@/components/admin-forms";
import { byId } from "@/lib/queries";

export default async function AdminStudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"]);
  const data = await readDb((db) => {
    const u = byId(db.users, id);
    if (!u || u.role !== "student") return null;
    const ens = db.enrollments.filter((e) => e.studentId === id).map((e) => ({ e, course: byId(db.courses, e.courseId) }));
    return { u, ens };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title={data.u.name} />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <UserForm roleDefault="student" user={data.u} />
        </Panel>
        <Panel>
          <h2 className="font-semibold mb-3">Enrolments</h2>
          <ul className="space-y-2 text-sm">
            {data.ens.map(({ e, course }) => (
              <li key={e.id} className="flex justify-between items-center">
                <span>{course?.title}</span>
                <UnenrollButton studentId={id} courseId={e.courseId} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
