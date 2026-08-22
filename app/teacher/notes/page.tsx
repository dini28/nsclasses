import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { ButtonLink, EmptyState, PageHeader, Panel } from "@/components/ui";
import { GenerateFromNote, MaterialForm } from "@/components/teacher-forms";
import { fmtDate } from "@/lib/format";

export default async function TeacherNotes() {
  const { user } = await requireRole(["teacher"]);
  const { courses, materials } = await readDb((db) => {
    const ids = teacherCourseIds(db, user.id);
    return {
      courses: db.courses.filter((c) => ids.includes(c.id)).map((c) => ({ id: c.id, title: c.title })),
      materials: db.materials.filter((m) => ids.includes(m.courseId)),
    };
  });
  return (
    <div>
      <PageHeader title="Notes" description="Upload, tag, and generate a draft quiz from a note." />
      {!courses.length ? (
        <EmptyState
          title="No courses assigned"
          body="You need a course before you can upload notes."
          action={<ButtonLink href="/teacher/classes" variant="secondary">My courses</ButtonLink>}
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-8">
          <Panel>
            <MaterialForm courses={courses} />
          </Panel>
          <div className="space-y-4">
            {courses[0] ? (
              <GenerateFromNote
                courseId={courses[0].id}
                materials={materials.map((m) => ({ id: m.id, title: m.title }))}
              />
            ) : null}
            {!materials.length ? (
              <EmptyState compact title="No notes uploaded" body="Uploaded notes for your courses will list here." />
            ) : (
              <ul className="space-y-2">
                {materials.map((m) => (
                  <li key={m.id} className="rounded-[10px] border border-line p-3 text-sm flex justify-between gap-3">
                    <span>
                      {m.title} · v{m.version} · {fmtDate(m.createdAt)}
                    </span>
                    <a className="text-accent shrink-0" href={`/api/files/material/${m.id}`}>
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
