import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel } from "@/components/ui";
import { QuestionForm } from "@/components/teacher-forms";
import { DataTable } from "@/components/data-table";

export default async function QuestionBank() {
  await requireRole(["admin"]);
  const { questions, subjects } = await readDb((db) => ({
    questions: db.questions.filter((q) => q.inBank),
    subjects: db.subjects.map((s) => ({ id: s.id, name: s.name })),
  }));
  return (
    <div>
      <PageHeader title="Question bank" description="Shared items for building quizzes across courses." />
      <div className="mb-8 grid gap-8 lg:grid-cols-2">
        <Panel>
          <QuestionForm subjects={subjects} />
        </Panel>
      </div>
      <DataTable
        searchable
        headers={[
          { key: "id", label: "ID" },
          { key: "prompt", label: "Prompt" },
          { key: "topic", label: "Topic" },
          { key: "diff", label: "Difficulty" },
        ]}
        rows={questions.map((r) => ({
          id: r.id,
          searchText: `${r.prompt} ${r.topic} ${r.id}`,
          cells: [
            <span key="id" className="font-mono text-xs">
              {r.id}
            </span>,
            <span key="p" className="line-clamp-2">
              {r.prompt}
            </span>,
            r.topic,
            r.difficulty,
          ],
        }))}
      />
    </div>
  );
}
