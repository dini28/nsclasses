import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { attendanceLabel, fmtDate, percent } from "@/lib/format";
import { Badge, PageHeader, Stat } from "@/components/ui";
import { DataTable } from "@/components/data-table";

export default async function AttendancePage() {
  const { user } = await requireRole(["student"]);
  const { rows, pct } = await readDb((db) => {
    const rec = db.attendance.filter((a) => a.studentId === user.id);
    const present = rec.filter((a) => a.status === "present" || a.status === "late").length;
    return {
      pct: percent(present, rec.length),
      rows: rec.map((a) => {
        const ses = byId(db.sessions, a.sessionId);
        const course = ses ? byId(db.courses, ses.courseId) : undefined;
        const subject = course?.title ?? "";
        const session = ses?.title ?? "";
        const date = ses?.startsAt ?? a.markedAt;
        return {
          id: a.id,
          searchText: `${subject} ${session} ${a.status}`,
          sortValues: { date, subject },
          cells: [
            fmtDate(date),
            subject,
            session,
            <Badge key="s" tone={a.status === "absent" ? "danger" : a.status === "late" ? "warning" : "success"}>
              {attendanceLabel(a.status)}
            </Badge>,
          ],
        };
      }),
    };
  });
  return (
    <div>
      <PageHeader title="Attendance" description="By date and subject, with an overall percentage." />
      <div className="mb-8 max-w-xs">
        <Stat label="Overall" value={`${pct}%`} />
      </div>
      <DataTable
        searchable
        headers={[
          { key: "date", label: "Date", sortable: true },
          { key: "subject", label: "Subject", sortable: true },
          { key: "session", label: "Session" },
          { key: "status", label: "Status" },
        ]}
        rows={rows}
      />
    </div>
  );
}
