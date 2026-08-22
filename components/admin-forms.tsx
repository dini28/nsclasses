"use client";

import { useActionState, useState } from "react";
import {
  saveUser,
  deleteUser,
  bulkDeactivate,
  importUsersCsv,
  enrollStudent,
  unenrollStudent,
  saveCourse,
  saveSubject,
  saveSession,
  saveSite,
  saveSettings,
} from "@/lib/actions-admin";
import { Button, Field, Input, Notice, Select, Textarea } from "./ui";
import type { Role } from "@/lib/types";

export function UserForm({
  roleDefault,
  user,
}: {
  roleDefault: Role;
  user?: { id: string; name: string; email: string; role: Role; phone: string; bio: string; active: boolean };
}) {
  const [state, action, pending] = useActionState(saveUser, {});
  return (
    <form action={action} className="space-y-3">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <Field label="Name" htmlFor="name" error={state.fieldErrors?.name}>
        <Input id="name" name="name" defaultValue={user?.name} required />
      </Field>
      <Field label="Email" htmlFor="email" error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" defaultValue={user?.email} required />
      </Field>
      <Field label="Role" htmlFor="role">
        <Select id="role" name="role" defaultValue={user?.role ?? roleDefault}>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
      <Field label="Phone" htmlFor="phone">
        <Input id="phone" name="phone" defaultValue={user?.phone} />
      </Field>
      <Field label="Bio" htmlFor="bio">
        <Textarea id="bio" name="bio" defaultValue={user?.bio} />
      </Field>
      <Field label={user ? "New password (optional)" : "Password"} htmlFor="password" error={state.fieldErrors?.password}>
        <Input id="password" name="password" type="password" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={user?.active ?? true} />
        Active
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}

export function CsvImport() {
  const [msg, setMsg] = useState("");
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const file = (e.currentTarget.elements.namedItem("csv") as HTMLInputElement).files?.[0];
        if (!file) return;
        const text = await file.text();
        const r = await importUsersCsv(text);
        setMsg(r.ok ?? r.error ?? "");
      }}
    >
      <Field label="CSV import (name,email,role)" htmlFor="csv">
        <input id="csv" name="csv" type="file" accept=".csv,text/csv" />
      </Field>
      <Button type="submit" variant="secondary">
        Import
      </Button>
      {msg ? <p className="text-sm">{msg}</p> : null}
    </form>
  );
}

export function BulkBar({ ids }: { ids: string[] }) {
  return (
    <form
      action={async () => {
        await bulkDeactivate(ids);
      }}
    >
      <Button type="submit" variant="danger">
        Deactivate selected
      </Button>
    </form>
  );
}

export function EnrollForm({
  students,
  courses,
}: {
  students: { id: string; name: string }[];
  courses: { id: string; title: string }[];
}) {
  return (
    <form
      className="flex flex-wrap gap-3 items-end"
      action={async (fd) => {
        await enrollStudent(String(fd.get("studentId")), String(fd.get("courseId")));
      }}
    >
      <Field label="Student" htmlFor="studentId">
        <Select id="studentId" name="studentId">
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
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
      <Button type="submit">Enrol</Button>
    </form>
  );
}

export function CourseForm({
  subjects,
  teachers,
  batches,
  course,
}: {
  subjects: { id: string; name: string }[];
  teachers: { id: string; name: string }[];
  batches: { id: string; name: string }[];
  course?: {
    id: string;
    title: string;
    slug: string;
    description: string;
    publicBlurb: string;
    subjectId: string;
    teacherId: string;
    batchId: string;
    scheduleLabel: string;
    published: boolean;
    cover: string;
  };
}) {
  const [state, action, pending] = useActionState(saveCourse, {});
  return (
    <form action={action} className="space-y-3">
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      {course ? <input type="hidden" name="id" value={course.id} /> : null}
      <Field label="Title" htmlFor="title" error={state.fieldErrors?.title}>
        <Input id="title" name="title" defaultValue={course?.title} required />
      </Field>
      <Field label="Slug" htmlFor="slug">
        <Input id="slug" name="slug" defaultValue={course?.slug} required />
      </Field>
      <Field label="Public blurb" htmlFor="publicBlurb">
        <Textarea id="publicBlurb" name="publicBlurb" defaultValue={course?.publicBlurb} />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" name="description" defaultValue={course?.description} />
      </Field>
      <Field label="Subject" htmlFor="subjectId">
        <Select id="subjectId" name="subjectId" defaultValue={course?.subjectId}>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Teacher" htmlFor="teacherId">
        <Select id="teacherId" name="teacherId" defaultValue={course?.teacherId}>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Batch" htmlFor="batchId">
        <Select id="batchId" name="batchId" defaultValue={course?.batchId}>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Schedule label" htmlFor="scheduleLabel">
        <Input id="scheduleLabel" name="scheduleLabel" defaultValue={course?.scheduleLabel} />
      </Field>
      <Field label="Cover path" htmlFor="cover">
        <Input id="cover" name="cover" defaultValue={course?.cover ?? "/images/course-physics.png"} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={course?.published ?? true} />
        Published
      </label>
      <Button type="submit" disabled={pending}>
        Save course
      </Button>
    </form>
  );
}

export function SubjectForm() {
  const [state, action, pending] = useActionState(saveSubject, {});
  return (
    <form action={action} className="space-y-3">
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Name" htmlFor="name" error={state.fieldErrors?.name}>
        <Input id="name" name="name" required />
      </Field>
      <Field label="Code" htmlFor="code">
        <Input id="code" name="code" />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" name="description" />
      </Field>
      <Button type="submit" disabled={pending}>
        Add subject
      </Button>
    </form>
  );
}

export function SessionForm({ courses }: { courses: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState(saveSession, {});
  return (
    <form action={action} className="space-y-3">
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
      <Field label="Starts" htmlFor="startsAt">
        <Input id="startsAt" name="startsAt" type="datetime-local" required />
      </Field>
      <Field label="Ends" htmlFor="endsAt">
        <Input id="endsAt" name="endsAt" type="datetime-local" required />
      </Field>
      <Field label="Room" htmlFor="room">
        <Input id="room" name="room" />
      </Field>
      <Field label="Notes" htmlFor="notes">
        <Input id="notes" name="notes" />
      </Field>
      <Button type="submit" disabled={pending}>
        Add session
      </Button>
    </form>
  );
}

export function SiteForm(props: {
  heroEyebrow: string;
  heroTitle: string;
  heroBody: string;
  aboutTitle: string;
  aboutBody: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  academyName: string;
}) {
  const [state, action, pending] = useActionState(saveSite, {});
  return (
    <form action={action} className="space-y-3">
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      {(
        [
          ["academyName", "Academy name", props.academyName],
          ["heroEyebrow", "Hero brand line", props.heroEyebrow],
          ["heroTitle", "Hero title", props.heroTitle],
          ["heroBody", "Hero body", props.heroBody],
          ["aboutTitle", "About title", props.aboutTitle],
          ["aboutBody", "About body", props.aboutBody],
          ["contactEmail", "Email", props.contactEmail],
          ["contactPhone", "Phone", props.contactPhone],
          ["contactAddress", "Address", props.contactAddress],
        ] as const
      ).map(([name, label, val]) => (
        <Field key={name} label={label} htmlFor={name}>
          {name.includes("Body") || name.includes("body") ? (
            <Textarea id={name} name={name} defaultValue={val} />
          ) : (
            <Input id={name} name={name} defaultValue={val} />
          )}
        </Field>
      ))}
      <Button type="submit" disabled={pending}>
        Save public copy
      </Button>
    </form>
  );
}

export function SettingsForm({
  brandTagline,
  aiSystemPrompt,
  aiAllowedTopics,
  aiDailyLimit,
}: {
  brandTagline: string;
  aiSystemPrompt: string;
  aiAllowedTopics: string[];
  aiDailyLimit: number;
}) {
  const [state, action, pending] = useActionState(saveSettings, {});
  return (
    <form action={action} className="space-y-3">
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Tagline" htmlFor="brandTagline">
        <Input id="brandTagline" name="brandTagline" defaultValue={brandTagline} />
      </Field>
      <Field label="Assistant system prompt" htmlFor="aiSystemPrompt">
        <Textarea id="aiSystemPrompt" name="aiSystemPrompt" defaultValue={aiSystemPrompt} />
      </Field>
      <Field label="Allowed topics (comma)" htmlFor="aiAllowedTopics">
        <Input id="aiAllowedTopics" name="aiAllowedTopics" defaultValue={aiAllowedTopics.join(", ")} />
      </Field>
      <Field label="Daily usage limit" htmlFor="aiDailyLimit">
        <Input id="aiDailyLimit" name="aiDailyLimit" type="number" defaultValue={aiDailyLimit} />
      </Field>
      <Button type="submit" disabled={pending}>
        Save settings
      </Button>
    </form>
  );
}

export function DeleteUserButton({ id }: { id: string }) {
  return (
    <form
      action={async () => {
        await deleteUser(id);
      }}
    >
      <Button type="submit" variant="ghost">
        Delete
      </Button>
    </form>
  );
}

export function UnenrollButton({ studentId, courseId }: { studentId: string; courseId: string }) {
  return (
    <form
      action={async () => {
        await unenrollStudent(studentId, courseId);
      }}
    >
      <Button type="submit" variant="ghost">
        Unenrol
      </Button>
    </form>
  );
}
