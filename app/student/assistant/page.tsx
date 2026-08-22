import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { AssistantChat, PracticePanel } from "@/components/assistant";
import { PageHeader, Panel } from "@/components/ui";
import { studentProgress } from "@/lib/queries";

export default async function AssistantPage() {
  const { user } = await requireRole(["student"]);
  const { thread, progress } = await readDb((db) => ({
    thread: db.threads.find((t) => t.userId === user.id),
    progress: studentProgress(db, user.id),
  }));
  return (
    <div>
      <PageHeader
        title="Assistant"
        description="Answers are grounded in your enrolled notes. Chat history stays on this desk."
      />
      <p className="text-sm text-muted mb-6 max-w-[65ch]">{progress.summary}</p>
      <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8">
        <AssistantChat threadId={thread?.id ?? null} messages={thread?.messages ?? []} />
        <Panel>
          <h2 className="font-semibold mb-3">Practice questions</h2>
          <PracticePanel />
        </Panel>
      </div>
    </div>
  );
}
