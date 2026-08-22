import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { GradeForm } from "@/components/teacher-forms";

export default async function AdminSubmission({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"]);
  const data = await readDb((db) => {
    const sub = byId(db.submissions, id);
    if (!sub) return null;
    const asg = byId(db.assignments, sub.assignmentId);
    if (!asg) return null;
    return { sub, asg, student: byId(db.users, sub.studentId) };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title={data.asg.title} description={`${data.student?.name} · ${fmtDateTime(data.sub.submittedAt)}`} />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <p className="text-sm whitespace-pre-wrap">{data.sub.textNote}</p>
        </Panel>
        <Panel>
          <GradeForm submissionId={data.sub.id} maxMarks={data.asg.maxMarks} grade={data.sub.grade} feedback={data.sub.feedback} />
        </Panel>
      </div>
    </div>
  );
}
