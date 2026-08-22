"use client";

import { useState } from "react";

export function DemoAccounts() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-10 rounded-[10px] border border-line bg-surface text-sm">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        Demo accounts
        <span className="text-muted font-normal">{open ? "Hide" : "Show"}</span>
      </button>
      {open ? (
        <div className="border-t border-line px-4 py-3">
          <ul className="space-y-1.5 text-muted">
            <li>
              <span className="text-ink">Student</span> · priya@nsacademy.edu
            </li>
            <li>
              <span className="text-ink">Teacher</span> · ananya@nsacademy.edu
            </li>
            <li>
              <span className="text-ink">Admin</span> · admin@nsacademy.edu
            </li>
          </ul>
          <p className="mt-3 text-muted">Password for all three: nsacademy</p>
        </div>
      ) : null}
    </div>
  );
}
