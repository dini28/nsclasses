import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { DataTable } from "@/components/data-table";

export default async function AdminQuizAttempts({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(["admin"]);
  const data = await readDb((db) => {
    const quiz = byId(db.quizzes, id);
    if (!quiz) return null;
    return {
      quiz,
      attempts: db.attempts
        .filter((a) => a.quizId === id)
        .map((a) => {
          const name = byId(db.users, a.studentId)?.name ?? "";
          return {
            id: a.id,
            searchText: name,
            cells: [name, a.score == null ? "–" : `${a.score}/${a.maxScore}`],
          };
        }),
    };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title={data.quiz.title} />
      <DataTable
        searchable
        headers={[
          { key: "name", label: "Student" },
          { key: "score", label: "Score" },
        ]}
        rows={data.attempts}
      />
    </div>
  );
}
