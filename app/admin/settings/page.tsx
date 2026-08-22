import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { SettingsForm } from "@/components/admin-forms";

export default async function AdminSettings() {
  await requireRole(["admin"]);
  const { settings, scale, templates } = await readDb((db) => ({
    settings: db.settings,
    scale: db.settings.gradingScale,
    templates: db.settings.emailTemplates,
  }));
  return (
    <div>
      <PageHeader title="Settings" description="Branding, grading scale, academic voice, and email templates." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <SettingsForm
            brandTagline={settings.brandTagline}
            aiSystemPrompt={settings.aiSystemPrompt}
            aiAllowedTopics={settings.aiAllowedTopics}
            aiDailyLimit={settings.aiDailyLimit}
          />
        </Panel>
        <div className="space-y-6">
          <Panel>
            <h2 className="font-semibold mb-3">Grading scale</h2>
            <p className="text-sm text-muted mb-3">Display only. Letter cut-offs used on progress views.</p>
            <ul className="text-sm space-y-1">
              {scale.map((s) => (
                <li key={s.letter} className="flex justify-between">
                  <span>{s.letter}</span>
                  <span className="tabular">{s.min}+</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="font-semibold mb-3">Email templates</h2>
            <p className="text-sm text-muted mb-3">Display only. The platform does not send email yet.</p>
            <ul className="space-y-3 text-sm">
              {templates.map((t) => (
                <li key={t.id}>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-muted">{t.subject}</p>
                  <p className="text-muted mt-1">{t.body}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
