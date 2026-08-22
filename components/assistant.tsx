"use client";

import { useState } from "react";
import { generatePractice, sendAssistantMessage } from "@/lib/actions-ai";
import { logPractice } from "@/lib/actions-student";
import { Button, Field, Input, Notice, Select, Textarea } from "./ui";
import type { ChatMessage } from "@/lib/types";

export function AssistantChat({
  threadId,
  messages,
}: {
  threadId: string | null;
  messages: ChatMessage[];
}) {
  const [tid, setTid] = useState(threadId);
  const [list, setList] = useState(messages);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function send() {
    if (!text.trim()) return;
    setPending(true);
    setError("");
    const optimistic: ChatMessage = { id: "tmp", role: "user", content: text, at: new Date().toISOString() };
    setList((m) => [...m, optimistic]);
    const q = text;
    setText("");
    const result = await sendAssistantMessage(tid, q);
    setPending(false);
    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }
    if ("threadId" in result) {
      setTid(result.threadId);
      setList((m) => [
        ...m.filter((x) => x.id !== "tmp"),
        optimistic,
        { id: "a", role: "assistant", content: result.reply, at: new Date().toISOString() },
      ]);
    }
  }

  return (
    <div className="flex flex-col h-[min(70vh,640px)] rounded-[10px] border border-line">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!list.length ? (
          <p className="text-sm text-muted">Ask about a topic from your notes, a graded comment, or what to study next.</p>
        ) : (
          list.map((m, i) => (
            <div key={m.id + i} className={m.role === "user" ? "ml-8" : "mr-8"}>
              <p className="text-xs text-muted mb-1">{m.role === "user" ? "You" : "Assistant"}</p>
              <div className="rounded-[8px] bg-surface px-3 py-2 text-sm whitespace-pre-wrap">{m.content}</div>
            </div>
          ))
        )}
      </div>
      {error ? (
        <div className="px-4">
          <Notice tone="error">{error}</Notice>
        </div>
      ) : null}
      <form
        className="p-3 border-t border-line flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label className="sr-only" htmlFor="ask">
          Question
        </label>
        <Textarea
          id="ask"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-12"
          placeholder="Ask from your notes"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send"}
        </Button>
      </form>
    </div>
  );
}

export function PracticePanel() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [items, setItems] = useState<{ id: string; prompt: string; options: string[]; topic: string; difficulty: string; type: string }[]>([]);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  async function load() {
    const rows = await generatePractice(topic, difficulty);
    setItems(rows);
    setFeedback({});
  }

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <Field label="Topic" htmlFor="topic">
          <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="mechanics" />
        </Field>
        <Field label="Difficulty" htmlFor="diff">
          <Select id="diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </Select>
        </Field>
        <div className="flex items-end">
          <Button type="button" onClick={load}>
            Generate practice
          </Button>
        </div>
      </div>
      {items.map((q) => (
        <div key={q.id} className="rounded-[10px] border border-line p-4 space-y-2">
          <p className="text-sm text-muted">
            {q.topic} · {q.difficulty}
          </p>
          <p className="font-medium">{q.prompt}</p>
          <ul className="space-y-1">
            {q.options.map((o, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="text-left text-sm hover:text-primary"
                  onClick={async () => {
                    const r = await logPractice(q.id, [i]);
                    if ("explanation" in r) {
                      setFeedback((f) => ({
                        ...f,
                        [q.id]: r.correct ? `Correct. ${r.explanation}` : `Not quite. ${r.explanation}`,
                      }));
                    }
                  }}
                >
                  {o}
                </button>
              </li>
            ))}
          </ul>
          {feedback[q.id] ? <Notice tone="info">{feedback[q.id]}</Notice> : null}
        </div>
      ))}
    </div>
  );
}
