import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { SessionForm } from "@/components/admin-forms";
import { DataTable } from "@/components/data-table";

export default async function AdminSchedule() {
  await requireRole(["admin"]);
  const { sessions, courses } = await readDb((db) => ({
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
    sessions: db.sessions.map((s) => {
      const course = byId(db.courses, s.courseId)?.title ?? "";
      return {
        id: s.id,
        searchText: `${s.title} ${course} ${s.room}`,
        sortValues: { title: s.title, when: s.startsAt },
        cells: [s.title, course, fmtDateTime(s.startsAt), s.room],
      };
    }),
  }));
  return (
    <div>
      <PageHeader title="Schedule" description="Sessions and the upcoming calendar." />
      <div className="mb-8 grid gap-8 lg:grid-cols-2">
        <Panel>
          <SessionForm courses={courses} />
        </Panel>
      </div>
      <DataTable
        searchable
        headers={[
          { key: "title", label: "Session", sortable: true },
          { key: "course", label: "Course" },
          { key: "when", label: "When", sortable: true },
          { key: "room", label: "Room" },
        ]}
        rows={sessions}
      />
    </div>
  );
}
