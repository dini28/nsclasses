"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startAttempt } from "@/lib/actions-student";
import { Button, Notice } from "./ui";

export function StartQuiz({ quizId }: { quizId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div className="space-y-3">
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button
        type="button"
        onClick={async () => {
          setPending(true);
          const r = await startAttempt(quizId);
          setPending(false);
          if ("error" in r && r.error) {
            setError(r.error);
            return;
          }
          if ("attemptId" in r) router.push(`/student/quizzes/${quizId}/attempt?aid=${r.attemptId}`);
        }}
        disabled={pending}
      >
        {pending ? "Opening…" : "Start quiz"}
      </Button>
    </div>
  );
}
