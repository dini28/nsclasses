import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { byId } from "@/lib/queries";
import { QuizPlayer } from "@/components/quiz-player";
import { PageHeader } from "@/components/ui";

export default async function QuizAttemptPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aid?: string }>;
}) {
  const { id } = await params;
  const { aid } = await searchParams;
  const { user } = await requireRole(["student"]);
  const data = await readDb((db) => {
    const quiz = byId(db.quizzes, id);
    const attempt = db.attempts.find((a) => a.id === aid && a.studentId === user.id && a.quizId === id);
    if (!quiz || !attempt || attempt.submittedAt) return null;
    const questions = quiz.questionIds.map((qid) => byId(db.questions, qid)!).filter(Boolean);
    return { quiz, attempt, questions };
  });
  if (!data) notFound();
  return (
    <div>
      <PageHeader title={data.quiz.title} description="Answers save as you go." />
      <QuizPlayer quiz={data.quiz} questions={data.questions} attemptId={data.attempt.id} initial={data.attempt.answers} />
    </div>
  );
}
