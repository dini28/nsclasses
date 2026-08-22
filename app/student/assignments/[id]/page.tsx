import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { canSeeCourse } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { assignmentLabel, fmtDateTime } from "@/lib/format";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { SubmitWorkForm } from "@/components/student-forms";

export default async function AssignmentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, session } = await requireRole(["student"]);
  const data = await readDb((db) => {
    const asg = byId(db.assignments, id);
    if (!asg || !asg.published) return null;
    if (!canSeeCourse(db, user.id, session.role, asg.courseId)) return null;
    const sub = db.submissions.find((s) => s.assignmentId === id && s.studentId === user.id);
    return { asg, sub, course: byId(db.courses, asg.courseId), teacher: byId(db.users, asg.createdBy) };
  });
  if (!data) notFound();
  const { asg, sub } = data;
  return (
    <div>
      <PageHeader
        title={asg.title}
        description={`${data.course?.title} · due ${fmtDateTime(asg.dueAt)} · max ${asg.maxMarks}`}
        actions={<Badge>{assignmentLabel(sub?.status ?? "not_started", sub?.late)}</Badge>}
      />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <h2 className="font-semibold mb-3">Brief</h2>
          <p className="text-sm whitespace-pre-wrap">{asg.description}</p>
          {asg.attachments.map((a) => (
            <pre key={a.name} className="mt-4 text-xs bg-surface p-3 rounded-[8px] overflow-x-auto">
              {a.body}
            </pre>
          ))}
        </Panel>
        <Panel>
          <h2 className="font-semibold mb-3">Your work</h2>
          {sub ? (
            <div className="text-sm space-y-2 mb-6">
              <p>Submitted {fmtDateTime(sub.submittedAt)}{sub.late ? " (late)" : ""}</p>
              {sub.textNote ? <p className="text-muted">{sub.textNote}</p> : null}
              {sub.files.map((f, i) => (
                <p key={i}>
                  <a className="text-accent" href={`/api/files/submission/${sub.id}__${i}`}>
                    {f.name}
                  </a>
                </p>
              ))}
              {sub.grade != null ? (
                <div className="pt-3 border-t border-line">
                  <p className="font-medium">
                    {sub.grade} / {asg.maxMarks}
                  </p>
                  <p className="text-muted mt-2 whitespace-pre-wrap">{sub.feedback}</p>
                  <p className="text-xs text-muted mt-2">Graded by {data.teacher?.name}</p>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted mb-4">Not started. Upload a file or leave a note.</p>
          )}
          <SubmitWorkForm assignmentId={asg.id} canResubmit={sub?.status !== "graded"} />
        </Panel>
      </div>
    </div>
  );
}
