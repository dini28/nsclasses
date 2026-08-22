import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { PageHeader, Panel } from "@/components/ui";
import { AssignmentForm } from "@/components/teacher-forms";

export default async function EditAssignment({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireRole(["teacher"]);
  const data = await readDb((db) => {
    const asg = db.assignments.find((a) => a.id === id);
    if (!asg || !teacherCourseIds(db, user.id).includes(asg.courseId)) return null;
    return {
      asg,
      courses: db.courses.filter((c) => c.teacherId === user.id).map((c) => ({ id: c.id, title: c.title })),
    };
  });
  if (!data) notFound();
  const due = data.asg.dueAt.slice(0, 16);
  return (
    <div>
      <PageHeader title="Edit assignment" description="Due date, marks, instructions, and publication." />
      <Panel className="max-w-xl">
        <AssignmentForm
          courses={data.courses}
          defaults={{
            id: data.asg.id,
            title: data.asg.title,
            description: data.asg.description,
            courseId: data.asg.courseId,
            dueAt: due,
            maxMarks: data.asg.maxMarks,
            published: data.asg.published,
          }}
        />
      </Panel>
    </div>
  );
}
