import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { SubjectForm } from "@/components/admin-forms";

export default async function AdminSubjects() {
  await requireRole(["admin"]);
  const subjects = await readDb((db) => db.subjects);
  return (
    <div>
      <PageHeader title="Subjects" description="Subject codes and names used when creating courses." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <SubjectForm />
        </Panel>
        <ul className="space-y-2">
          {subjects.map((s) => (
            <li key={s.id} className="rounded-[10px] border border-line p-4">
              <p className="font-medium">{s.name} <span className="text-muted font-mono text-sm">{s.code}</span></p>
              <p className="text-sm text-muted">{s.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
