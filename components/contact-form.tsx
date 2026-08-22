"use client";

import { useActionState } from "react";
import { contactAction } from "@/lib/actions-admin";
import { Button, Field, Input, Notice, Select, Textarea } from "@/components/ui";

export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, {});
  return (
    <form action={action} className="space-y-4">
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Name" htmlFor="name" error={state.fieldErrors?.name}>
        <Input id="name" name="name" required />
      </Field>
      <Field label="Email" htmlFor="email" error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" required />
      </Field>
      <Field label="Topic" htmlFor="topic">
        <Select id="topic" name="topic" defaultValue="Admissions">
          <option>Admissions</option>
          <option>Fees</option>
          <option>Existing student</option>
          <option>Other</option>
        </Select>
      </Field>
      <Field label="Message" htmlFor="message" error={state.fieldErrors?.message}>
        <Textarea id="message" name="message" required />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
