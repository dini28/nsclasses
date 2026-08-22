import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { AnnouncementForm } from "@/components/teacher-forms";

export default async function AdminAnnouncements() {
  await requireRole(["admin"]);
  const { list, courses } = await readDb((db) => ({
    list: db.announcements,
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
  }));
  return (
    <div>
      <PageHeader title="Announcements" description="Target by everyone, role, course, or batch. Delivered as in-app notifications." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <AnnouncementForm courses={courses} admin />
        </Panel>
        <ul className="space-y-3">
          {list.map((a) => (
            <li key={a.id} className="rounded-[10px] border border-line p-4">
              <p className="font-medium">{a.title}</p>
              <p className="text-sm text-muted">{a.body}</p>
              <p className="text-xs text-muted mt-2">
                {a.audience} {a.targetId ?? ""} · {fmtDateTime(a.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
