"use client";

import { useActionState, useState } from "react";
import { submitAssignment } from "@/lib/actions-student";
import { Button, Field, Notice, Textarea } from "./ui";
import type { ActionState } from "@/lib/actions-auth";

export function SubmitWorkForm({ assignmentId, canResubmit }: { assignmentId: string; canResubmit: boolean }) {
  const [state, setState] = useState<ActionState>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    const result = await submitAssignment(assignmentId, formData);
    setState(result);
    setPending(false);
  }

  if (!canResubmit) {
    return <Notice tone="info">This submission is graded. You cannot replace it.</Notice>;
  }

  return (
    <form action={onSubmit} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Files" htmlFor="files" hint="PDF, images, or text. Max 8 MB each.">
        <input
          id="files"
          name="files"
          type="file"
          multiple
          className="block w-full text-sm file:mr-3 file:h-10 file:px-3 file:rounded-[8px] file:border file:border-line file:bg-surface"
        />
      </Field>
      <Field label="Note to teacher" htmlFor="note">
        <Textarea id="note" name="note" />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Uploading…" : "Submit work"}
      </Button>
    </form>
  );
}

export function ProfileForms({
  name,
  phone,
  bio,
  update,
  changePw,
}: {
  name: string;
  phone: string;
  bio: string;
  update: (s: ActionState, d: FormData) => Promise<ActionState>;
  changePw: (s: ActionState, d: FormData) => Promise<ActionState>;
}) {
  const [a, actA, pA] = useActionState(update, {});
  const [b, actB, pB] = useActionState(changePw, {});
  return (
    <div className="grid lg:grid-cols-2 gap-10">
      <form action={actA} className="space-y-4">
        {a.ok ? <Notice tone="ok">{a.ok}</Notice> : null}
        {a.error ? <Notice tone="error">{a.error}</Notice> : null}
        <Field label="Name" htmlFor="name" error={a.fieldErrors?.name}>
          <input id="name" name="name" defaultValue={name} className="h-10 w-full rounded-[8px] border border-line px-3 text-sm" />
        </Field>
        <Field label="Phone" htmlFor="phone">
          <input id="phone" name="phone" defaultValue={phone} className="h-10 w-full rounded-[8px] border border-line px-3 text-sm" />
        </Field>
        <Field label="Bio" htmlFor="bio">
          <textarea id="bio" name="bio" defaultValue={bio} className="min-h-24 w-full rounded-[8px] border border-line px-3 py-2 text-sm" />
        </Field>
        <Button type="submit" disabled={pA}>
          {pA ? "Saving…" : "Save profile"}
        </Button>
      </form>
      <form action={actB} className="space-y-4">
        {b.ok ? <Notice tone="ok">{b.ok}</Notice> : null}
        {b.error ? <Notice tone="error">{b.error}</Notice> : null}
        <Field label="Current password" htmlFor="current" error={b.fieldErrors?.current}>
          <input id="current" name="current" type="password" className="h-10 w-full rounded-[8px] border border-line px-3 text-sm" />
        </Field>
        <Field label="New password" htmlFor="next" error={b.fieldErrors?.next}>
          <input id="next" name="next" type="password" className="h-10 w-full rounded-[8px] border border-line px-3 text-sm" />
        </Field>
        <Field label="Confirm password" htmlFor="confirm" error={b.fieldErrors?.confirm}>
          <input id="confirm" name="confirm" type="password" className="h-10 w-full rounded-[8px] border border-line px-3 text-sm" />
        </Field>
        <Button type="submit" disabled={pB} variant="secondary">
          {pB ? "Updating…" : "Update password"}
        </Button>
      </form>
    </div>
  );
}
