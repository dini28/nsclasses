import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { GradeForm } from "@/components/teacher-forms";

export default async function SubmissionReview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireRole(["teacher"]);
  const data = await readDb((db) => {
    const sub = byId(db.submissions, id);
    if (!sub) return null;
    const asg = byId(db.assignments, sub.assignmentId);
    if (!asg || !teacherCourseIds(db, user.id).includes(asg.courseId)) return null;
    return { sub, asg, student: byId(db.users, sub.studentId) };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title={data.asg.title} description={`${data.student?.name} · submitted ${fmtDateTime(data.sub.submittedAt)}`} />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <h2 className="font-semibold mb-3">Work</h2>
          <p className="text-sm whitespace-pre-wrap">{data.sub.textNote || "No note."}</p>
          <ul className="mt-4 text-sm">
            {data.sub.files.map((f, i) => (
              <li key={i}>
                <a className="text-accent" href={`/api/files/submission/${data.sub.id}__${i}`}>
                  {f.name}
                </a>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <GradeForm submissionId={data.sub.id} maxMarks={data.asg.maxMarks} grade={data.sub.grade} feedback={data.sub.feedback} />
        </Panel>
      </div>
    </div>
  );
}
