import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { studentProgress } from "@/lib/queries";
import { ButtonLink, EmptyState, PageHeader, Panel } from "@/components/ui";
import { BarChart, Sparkline } from "@/components/charts";
import { percent } from "@/lib/format";

function Meter({ label, done, total }: { label: string; done: number; total: number }) {
  const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm mb-2">
        <span>{label}</span>
        <span className="font-mono tabular text-muted">
          {done} / {total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-surface-2 overflow-hidden" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full bg-primary rounded-full transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default async function ProgressPage() {
  const { user } = await requireRole(["student"]);
  const progress = await readDb((db) => studentProgress(db, user.id));
  const hasGrades = progress.graded.length > 0;
  const hasTopics = progress.byTopic.length > 0;

  return (
    <div>
      <PageHeader title="Progress" description="Grade trend, quiz topics, and completion." />
      <p className="max-w-[65ch] mb-8 text-muted">{progress.summary}</p>
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel>
          {hasGrades ? (
            <Sparkline label="Assignment marks over time" values={progress.graded.map((g) => g.pct)} />
          ) : (
            <EmptyState
              compact
              title="No graded work yet"
              body="When assignments are marked, your trend line appears here."
              action={<ButtonLink href="/student/assignments" variant="secondary">Assignments</ButtonLink>}
            />
          )}
        </Panel>
        <Panel>
          {hasTopics ? (
            <BarChart
              label="Quiz performance by topic"
              items={progress.byTopic.map((t) => ({ label: t.topic, value: t.pct }))}
            />
          ) : (
            <EmptyState
              compact
              title="No quiz topics yet"
              body="Sit a quiz to see topic breakdowns."
              action={<ButtonLink href="/student/quizzes" variant="secondary">Quizzes</ButtonLink>}
            />
          )}
        </Panel>
        <Panel className="lg:col-span-2">
          <h2 className="font-semibold mb-5">Completion</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <Meter
              label="Assignments"
              done={progress.completion.assignments.done}
              total={progress.completion.assignments.total}
            />
            <Meter label="Quizzes" done={progress.completion.quizzes.done} total={progress.completion.quizzes.total} />
          </div>
          <p className="mt-4 text-sm text-muted">
            Overall{" "}
            <span className="font-mono tabular text-ink">
              {percent(
                progress.completion.assignments.done + progress.completion.quizzes.done,
                Math.max(
                  progress.completion.assignments.total + progress.completion.quizzes.total,
                  1,
                ),
              )}
              %
            </span>{" "}
            of published work finished.
          </p>
        </Panel>
      </div>
    </div>
  );
}
