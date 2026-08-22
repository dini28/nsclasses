import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { searchMaterials } from "@/lib/queries";
import { studentCourseIds } from "@/lib/rbac";
import { EmptyState, PageHeader, Select } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; course?: string; subject?: string }>;
}) {
  const { q = "", course = "", subject = "" } = await searchParams;
  const { user } = await requireRole(["student"]);
  const { rows, courses, subjects } = await readDb((db) => {
    const ids = studentCourseIds(db, user.id);
    return {
      rows: searchMaterials(db, ids, q, course, subject),
      courses: db.courses.filter((c) => ids.includes(c.id)),
      subjects: db.subjects,
    };
  });
  return (
    <div>
      <PageHeader title="Notes" description="Search by title, tag, or body. Filter by course and subject." />
      <form className="grid sm:grid-cols-4 gap-3 mb-8">
        <input name="q" defaultValue={q} placeholder="Search notes" className="h-10 rounded-[8px] border border-line px-3 text-sm sm:col-span-2" />
        <Select name="course" defaultValue={course}>
          <option value="">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
        <Select name="subject" defaultValue={subject}>
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <button className="h-10 rounded-[8px] bg-primary text-on-primary text-sm font-medium sm:col-span-4 md:col-span-1">
          Filter
        </button>
      </form>
      {!rows.length ? (
        <EmptyState title="No notes" body="Teachers have not uploaded notes for your courses, or the filter is too tight." />
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className="rounded-[10px] border border-line p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium">{m.title}</p>
                <p className="text-sm text-muted">
                  {m.type} · v{m.version} · {fmtDate(m.createdAt)} · {m.tags.join(", ")}
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                {m.url ? (
                  <a className="text-accent" href={m.url} target="_blank" rel="noreferrer">
                    Open link
                  </a>
                ) : null}
                <a className="text-accent" href={`/api/files/material/${m.id}`}>
                  Download
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
