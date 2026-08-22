import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { SettingsForm } from "@/components/admin-forms";

export default async function AdminAssistant() {
  await requireRole(["admin"]);
  const settings = await readDb((db) => db.settings);
  return (
    <div>
      <PageHeader
        title="Assistant settings"
        description="System prompt, allowed topics, and daily usage cap. Knowledge sources are the course notes already on the platform."
      />
      <Panel className="max-w-xl">
        <SettingsForm
          brandTagline={settings.brandTagline}
          aiSystemPrompt={settings.aiSystemPrompt}
          aiAllowedTopics={settings.aiAllowedTopics}
          aiDailyLimit={settings.aiDailyLimit}
        />
      </Panel>
    </div>
  );
}
