import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { byId } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { DataTable } from "@/components/data-table";

export default async function QuizResultsTeacher({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireRole(["teacher"]);
  const data = await readDb((db) => {
    const quiz = byId(db.quizzes, id);
    if (!quiz || !teacherCourseIds(db, user.id).includes(quiz.courseId)) return null;
    const attempts = db.attempts
      .filter((a) => a.quizId === id && a.submittedAt)
      .map((a) => {
        const name = byId(db.users, a.studentId)?.name ?? "";
        return {
          id: a.id,
          searchText: name,
          sortValues: { name },
          cells: [name, a.score == null ? "–" : `${a.score} / ${a.maxScore}`, a.status.replace("_", " ")],
        };
      });
    return { quiz, attempts };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title={data.quiz.title} description="Course-level attempts." />
      <DataTable
        searchable
        headers={[
          { key: "name", label: "Student", sortable: true },
          { key: "score", label: "Score" },
          { key: "status", label: "Status" },
        ]}
        rows={data.attempts}
      />
    </div>
  );
}
