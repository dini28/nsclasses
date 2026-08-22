import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { ButtonLink, EmptyState, PageHeader, Panel } from "@/components/ui";
import { AttendancePicker } from "@/components/teacher-forms";

export default async function TeacherAttendance({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const { session: focusId } = await searchParams;
  const { user } = await requireRole(["teacher"]);
  const sessions = await readDb((db) => {
    const ids = teacherCourseIds(db, user.id);
    let list = db.sessions
      .filter((s) => ids.includes(s.courseId))
      .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
    if (focusId) {
      const focused = list.filter((s) => s.id === focusId);
      const rest = list.filter((s) => s.id !== focusId);
      list = [...focused, ...rest];
    }
    return list.slice(0, 8).map((s) => {
      const students = db.enrollments
        .filter((e) => e.courseId === s.courseId)
        .map((e) => {
          const rec = db.attendance.find((a) => a.sessionId === s.id && a.studentId === e.studentId);
          return {
            student: byId(db.users, e.studentId)!,
            status: rec?.status ?? ("absent" as const),
          };
        });
      return { session: s, course: byId(db.courses, s.courseId), students };
    });
  });
  return (
    <div>
      <PageHeader title="Attendance" description="Mark and correct your sessions." />
      {!sessions.length ? (
        <EmptyState
          title="No sessions yet"
          body="When the schedule lists sessions for your courses, they appear here for marking."
          action={<ButtonLink href="/teacher/classes" variant="secondary">My courses</ButtonLink>}
        />
      ) : (
        <div className="space-y-8">
          {sessions.map(({ session, course, students }) => (
            <Panel key={session.id} className={focusId === session.id ? "ring-2 ring-primary/30" : undefined}>
              <h2 className="font-semibold">{session.title}</h2>
              <p className="text-sm text-muted mb-4">
                {course?.title} · {fmtDateTime(session.startsAt)}
              </p>
              {!students.length ? (
                <p className="text-sm text-muted">No students enrolled on this course yet.</p>
              ) : (
                <ul className="space-y-2">
                  {students.map((s) => (
                    <li key={s.student.id} className="flex items-center justify-between gap-3 text-sm">
                      <span>{s.student.name}</span>
                      <AttendancePicker sessionId={session.id} studentId={s.student.id} value={s.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
