import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { fmtDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { DataTable } from "@/components/data-table";
import { AttendancePicker } from "@/components/teacher-forms";

export default async function AdminAttendance() {
  await requireRole(["admin"]);
  const rows = await readDb((db) =>
    db.attendance.map((a) => {
      const ses = byId(db.sessions, a.sessionId);
      const student = byId(db.users, a.studentId)?.name ?? "";
      const session = ses?.title ?? "";
      const date = ses?.startsAt ?? a.markedAt;
      return {
        id: a.id,
        searchText: `${student} ${session} ${a.status}`,
        sortValues: { student, date },
        cells: [
          student,
          session,
          fmtDate(date),
          <AttendancePicker key="p" sessionId={a.sessionId} studentId={a.studentId} value={a.status} />,
        ],
      };
    }),
  );
  return (
    <div>
      <PageHeader title="Attendance" description="Correct any mark. Reports live under Analytics." />
      <DataTable
        searchable
        headers={[
          { key: "student", label: "Student", sortable: true },
          { key: "session", label: "Session" },
          { key: "date", label: "Date", sortable: true },
          { key: "status", label: "Mark" },
        ]}
        rows={rows}
      />
    </div>
  );
}
