"use client";

import { ButtonLink } from "@/components/ui";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-[50dvh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md space-y-4 rounded-[10px] border border-line bg-bg p-6 shadow-[var(--shadow)]">
        <p className="text-sm font-medium text-primary">NS Academy</p>
        <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
        <p className="text-muted text-sm">{error.message || "The desk hit an unexpected error."}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="h-10 px-4 rounded-[8px] bg-primary text-on-primary text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Try again
          </button>
          <ButtonLink href="/" variant="secondary">
            Home
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
