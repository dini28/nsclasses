import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { SiteForm } from "@/components/admin-forms";
import { fmtDateTime } from "@/lib/format";

export default async function AdminContent() {
  await requireRole(["admin"]);
  const { site, contacts } = await readDb((db) => ({ site: db.site, contacts: db.contacts }));
  return (
    <div>
      <PageHeader title="Public site" description="Hero, about, and contact details shown on the marketing pages." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <SiteForm {...site} />
        </Panel>
        <Panel>
          <h2 className="font-semibold mb-3">Contact inbox</h2>
          <ul className="space-y-3 text-sm">
            {contacts.map((c) => (
              <li key={c.id} className="border-b border-line pb-3">
                <p className="font-medium">{c.name} · {c.topic}</p>
                <p className="text-muted">{c.message}</p>
                <p className="text-xs text-muted mt-1">{c.email} · {fmtDateTime(c.createdAt)}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
