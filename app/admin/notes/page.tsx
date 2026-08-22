import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { MaterialForm } from "@/components/teacher-forms";
import { fmtDate } from "@/lib/format";

export default async function AdminNotes() {
  await requireRole(["admin"]);
  const { materials, courses } = await readDb((db) => ({
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
    materials: db.materials,
  }));
  return (
    <div>
      <PageHeader title="Notes" description="Categorise, tag, and version notes across the academy." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <MaterialForm courses={courses} />
        </Panel>
        <ul className="space-y-2">
          {materials.map((m) => (
            <li key={m.id} className="rounded-[10px] border border-line p-3 text-sm flex justify-between">
              <span>
                {m.title} · v{m.version} · {fmtDate(m.createdAt)} · {m.tags.join(", ")}
              </span>
              <a className="text-accent" href={`/api/files/material/${m.id}`}>
                Download
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
