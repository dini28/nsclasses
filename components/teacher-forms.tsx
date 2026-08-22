"use client";

import { useActionState, useState } from "react";
import { gradeSubmission, postAnnouncement, upsertAssignment, uploadMaterial, upsertQuiz, addBankQuestion } from "@/lib/actions-teacher";
import { generateQuizFromMaterial } from "@/lib/actions-ai";
import { Button, Field, Input, Notice, Select, Textarea } from "./ui";
import type { ActionState } from "@/lib/actions-auth";
import { markAttendance } from "@/lib/actions-teacher";
import type { AttendanceStatus } from "@/lib/types";

export function GradeForm({ submissionId, maxMarks, grade, feedback }: { submissionId: string; maxMarks: number; grade?: number | null; feedback?: string }) {
  const [state, action, pending] = useActionState(gradeSubmission, {});
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <input type="hidden" name="submissionId" value={submissionId} />
      <Field label={`Marks (max ${maxMarks})`} htmlFor="grade" error={state.fieldErrors?.grade}>
        <Input id="grade" name="grade" type="number" min={0} max={maxMarks} step="0.5" defaultValue={grade ?? ""} required />
      </Field>
      <Field label="Feedback" htmlFor="feedback" error={state.fieldErrors?.feedback}>
        <Textarea id="feedback" name="feedback" defaultValue={feedback ?? ""} required />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save grade"}
      </Button>
    </form>
  );
}

export function AssignmentForm({
  courses,
  defaults,
}: {
  courses: { id: string; title: string }[];
  defaults?: { id?: string; title?: string; description?: string; courseId?: string; dueAt?: string; maxMarks?: number; published?: boolean };
}) {
  const [state, action, pending] = useActionState(upsertAssignment, {});
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      {defaults?.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
      <Field label="Title" htmlFor="title" error={state.fieldErrors?.title}>
        <Input id="title" name="title" defaultValue={defaults?.title} required />
      </Field>
      <Field label="Course" htmlFor="courseId" error={state.fieldErrors?.courseId}>
        <Select id="courseId" name="courseId" defaultValue={defaults?.courseId}>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Due" htmlFor="dueAt" error={state.fieldErrors?.dueAt}>
        <Input id="dueAt" name="dueAt" type="datetime-local" defaultValue={defaults?.dueAt} required />
      </Field>
      <Field label="Max marks" htmlFor="maxMarks">
        <Input id="maxMarks" name="maxMarks" type="number" defaultValue={defaults?.maxMarks ?? 10} />
      </Field>
      <Field label="Description" htmlFor="description" error={state.fieldErrors?.description}>
        <Textarea id="description" name="description" defaultValue={defaults?.description} required />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={defaults?.published ?? true} />
        Publish
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save assignment"}
      </Button>
    </form>
  );
}

export function MaterialForm({ courses }: { courses: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState(uploadMaterial, {});
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Title" htmlFor="title" error={state.fieldErrors?.title}>
        <Input id="title" name="title" required />
      </Field>
      <Field label="Course" htmlFor="courseId">
        <Select id="courseId" name="courseId">
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Type" htmlFor="type">
        <Select id="type" name="type">
          <option value="notes">Notes</option>
          <option value="pdf">PDF</option>
          <option value="doc">Doc</option>
          <option value="video">Video</option>
          <option value="image">Image</option>
          <option value="link">Link</option>
        </Select>
      </Field>
      <Field label="Tags" htmlFor="tags" hint="Comma separated">
        <Input id="tags" name="tags" />
      </Field>
      <Field label="External URL" htmlFor="url">
        <Input id="url" name="url" />
      </Field>
      <Field label="Body / notes" htmlFor="body">
        <Textarea id="body" name="body" />
      </Field>
      <Field label="File" htmlFor="file">
        <input id="file" name="file" type="file" />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Uploading…" : "Add note"}
      </Button>
    </form>
  );
}

export function AnnouncementForm({
  courses,
  admin,
}: {
  courses: { id: string; title: string }[];
  admin?: boolean;
}) {
  const [state, action, pending] = useActionState(postAnnouncement, {});
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Title" htmlFor="title" error={state.fieldErrors?.title}>
        <Input id="title" name="title" required />
      </Field>
      <Field label="Body" htmlFor="body" error={state.fieldErrors?.body}>
        <Textarea id="body" name="body" required />
      </Field>
      {admin ? (
        <Field label="Audience" htmlFor="audience">
          <Select id="audience" name="audience" defaultValue="all">
            <option value="all">Everyone</option>
            <option value="role">Role</option>
            <option value="course">Course</option>
            <option value="batch">Batch</option>
          </Select>
        </Field>
      ) : (
        <input type="hidden" name="audience" value="course" />
      )}
      <Field label="Target" htmlFor="targetId">
        <Select id="targetId" name="targetId">
          {admin ? <option value="student">Students</option> : null}
          {admin ? <option value="teacher">Teachers</option> : null}
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Posting…" : "Post announcement"}
      </Button>
    </form>
  );
}

export function AttendancePicker({ sessionId, studentId, value }: { sessionId: string; studentId: string; value: AttendanceStatus }) {
  const [v, setV] = useState(value);
  return (
    <select
      className="h-10 rounded-[8px] border border-line text-sm"
      value={v}
      onChange={async (e) => {
        const next = e.target.value as AttendanceStatus;
        setV(next);
        await markAttendance(sessionId, studentId, next);
      }}
    >
      <option value="present">Present</option>
      <option value="late">Late</option>
      <option value="absent">Absent</option>
      <option value="excused">Excused</option>
    </select>
  );
}

export function GenerateFromNote({ materials, courseId }: { materials: { id: string; title: string }[]; courseId: string }) {
  const [msg, setMsg] = useState("");
  return (
    <form
      className="flex flex-wrap gap-3 items-end"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const id = String(fd.get("materialId"));
        const r = await generateQuizFromMaterial(id, courseId);
        setMsg("error" in r && r.error ? r.error : `Draft quiz with ${"count" in r ? r.count : 0} questions. Review it under Quizzes.`);
      }}
    >
      <Field label="Generate quiz from note" htmlFor="materialId">
        <Select id="materialId" name="materialId">
          {materials.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </Select>
      </Field>
      <Button type="submit">Generate draft</Button>
      {msg ? <p className="text-sm text-muted w-full">{msg}</p> : null}
    </form>
  );
}

export function QuestionForm({ subjects }: { subjects: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(addBankQuestion, {});
  return (
    <form action={action} className="space-y-4">
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Prompt" htmlFor="prompt" error={state.fieldErrors?.prompt}>
        <Textarea id="prompt" name="prompt" required />
      </Field>
      <Field label="Options (one per line)" htmlFor="options" error={state.fieldErrors?.options}>
        <Textarea id="options" name="options" required />
      </Field>
      <Field label="Correct indexes (comma, 0-based)" htmlFor="correct" error={state.fieldErrors?.correct}>
        <Input id="correct" name="correct" defaultValue="0" />
      </Field>
      <Field label="Explanation" htmlFor="explanation">
        <Textarea id="explanation" name="explanation" />
      </Field>
      <Field label="Topic" htmlFor="topic">
        <Input id="topic" name="topic" defaultValue="general" />
      </Field>
      <Field label="Difficulty" htmlFor="difficulty">
        <Select id="difficulty" name="difficulty">
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </Select>
      </Field>
      <Field label="Subject" htmlFor="subjectId">
        <Select id="subjectId" name="subjectId">
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>
      <Button type="submit" disabled={pending}>
        Add to bank
      </Button>
    </form>
  );
}

export function QuizBuilder({
  courses,
  questions,
}: {
  courses: { id: string; title: string }[];
  questions: { id: string; prompt: string }[];
}) {
  const [state, action, pending] = useActionState(upsertQuiz, {});
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Title" htmlFor="title" error={state.fieldErrors?.title}>
        <Input id="title" name="title" required />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" name="description" />
      </Field>
      <Field label="Course" htmlFor="courseId">
        <Select id="courseId" name="courseId">
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Mode" htmlFor="mode">
        <Select id="mode" name="mode">
          <option value="practice">Practice</option>
          <option value="timed">Timed test</option>
          <option value="graded">Graded assessment</option>
          <option value="adaptive">Adaptive</option>
        </Select>
      </Field>
      <Field label="Time limit (minutes, optional)" htmlFor="timeLimitMin">
        <Input id="timeLimitMin" name="timeLimitMin" type="number" />
      </Field>
      <Field label="Question IDs (comma separated)" htmlFor="questionIds">
        <Textarea id="questionIds" name="questionIds" defaultValue={questions.slice(0, 4).map((q) => q.id).join(",")} />
        <p className="text-xs text-muted mt-1">{questions.length} in bank. Example IDs shown.</p>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" />
        Publish now
      </label>
      <Button type="submit" disabled={pending}>
        Save quiz
      </Button>
    </form>
  );
}
