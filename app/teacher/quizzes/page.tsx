import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { teacherCourseIds } from "@/lib/rbac";
import { quizModeLabel } from "@/lib/format";
import { PageHeader, Panel, Button } from "@/components/ui";
import { QuizBuilder } from "@/components/teacher-forms";
import { approveGeneratedQuiz, releaseQuizResults } from "@/lib/actions-teacher";

export default async function TeacherQuizzes() {
  const { user } = await requireRole(["teacher"]);
  const { quizzes, courses, questions } = await readDb((db) => {
    const ids = teacherCourseIds(db, user.id);
    return {
      quizzes: db.quizzes.filter((q) => ids.includes(q.courseId)),
      courses: db.courses.filter((c) => ids.includes(c.id)).map((c) => ({ id: c.id, title: c.title })),
      questions: db.questions.filter((q) => q.inBank).map((q) => ({ id: q.id, prompt: q.prompt })),
    };
  });
  return (
    <div>
      <PageHeader title="Quizzes" description="Build from the bank. Approve generated drafts before students see them." />
      <div className="grid lg:grid-cols-2 gap-8">
        <Panel>
          <h2 className="font-semibold mb-4">New quiz</h2>
          <QuizBuilder courses={courses} questions={questions} />
        </Panel>
        <ul className="space-y-3">
          {quizzes.map((q) => (
            <li key={q.id} className="rounded-[10px] border border-line p-4 space-y-2">
              <p className="font-medium">{q.title}</p>
              <p className="text-sm text-muted">
                {quizModeLabel(q.mode)} · {q.published ? "Published" : "Draft"}
                {q.pendingReview ? " · needs review" : ""}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href={`/teacher/quizzes/${q.id}`} className="text-sm text-accent">
                  Results
                </Link>
                {q.pendingReview ? (
                  <form action={approveGeneratedQuiz.bind(null, q.id)}>
                    <Button type="submit" variant="secondary">
                      Approve and publish
                    </Button>
                  </form>
                ) : null}
                {q.mode === "graded" && !q.resultsReleased ? (
                  <form action={releaseQuizResults.bind(null, q.id)}>
                    <Button type="submit" variant="secondary">
                      Release results
                    </Button>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
