import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { fmtDateTime } from "@/lib/format";
import { PageHeader, Panel } from "@/components/ui";
import { AnnouncementForm } from "@/components/teacher-forms";

export default async function TeacherAnnouncements() {
  const { user } = await requireRole(["teacher"]);
  const { courses, list } = await readDb((db) => {
    const ids = teacherCourseIds(db, user.id);
    return {
      courses: db.courses.filter((c) => ids.includes(c.id)).map((c) => ({ id: c.id, title: c.title })),
      list: db.announcements.filter((a) => a.authorId === user.id || (a.audience === "course" && a.targetId && ids.includes(a.targetId))),
    };
  });
  return (
    <div>
      <PageHeader title="Announcements" description="Post to your courses. Students see these as notifications." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <AnnouncementForm courses={courses} />
        </Panel>
        <ul className="space-y-3">
          {list.map((a) => (
            <li key={a.id} className="rounded-[10px] border border-line p-4">
              <p className="font-medium">{a.title}</p>
              <p className="text-sm text-muted mt-1">{a.body}</p>
              <p className="text-xs text-muted mt-2">{fmtDateTime(a.createdAt)}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
