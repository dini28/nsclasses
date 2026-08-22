import Link from "next/link";
import {
  Children,
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-primary text-on-primary hover:bg-primary-hover",
    secondary: "bg-surface text-ink border border-line hover:bg-surface-2",
    ghost: "bg-transparent text-ink hover:bg-surface-2",
    danger: "bg-danger text-white hover:opacity-90",
  }[variant];
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[8px] text-sm font-medium transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] disabled:opacity-50 disabled:pointer-events-none",
        focusRing,
        styles,
        className,
      )}
      {...props}
    />
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: "primary" | "secondary" | "ghost" | "inverse" | "on-dark";
  className?: string;
  children: ReactNode;
}) {
  const styles = {
    primary: "bg-primary text-on-primary hover:bg-primary-hover",
    secondary: "bg-surface text-ink border border-line hover:bg-surface-2",
    ghost: "bg-transparent text-ink hover:bg-surface-2",
    inverse: "bg-white text-[oklch(0.22_0.028_330)] hover:bg-white/92",
    "on-dark": "bg-transparent text-white border border-white/35 hover:bg-white/10",
  }[variant];
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[8px] text-sm font-medium transition-transform duration-150 active:scale-[0.96]",
        focusRing,
        styles,
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const describedBy = [error ? `${htmlFor}-error` : null, !error && hint ? `${htmlFor}-hint` : null]
    .filter(Boolean)
    .join(" ");

  const control = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const el = child as ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
    return cloneElement(el, {
      id: el.props.id ?? htmlFor,
      "aria-invalid": error ? true : el.props["aria-invalid"],
      "aria-describedby": describedBy || el.props["aria-describedby"],
    });
  });

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {control}
      {hint && !error ? (
        <p id={`${htmlFor}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const control =
  "h-10 w-full rounded-[8px] border border-line bg-bg px-3 text-sm text-ink placeholder:text-muted/80 focus:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, props.className)} {...props} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "h-auto min-h-28 py-2", props.className)} {...props} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, props.className)} {...props} />;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-[10px] bg-surface p-5 shadow-[var(--shadow)]", className)}>{children}</div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-[10px] border border-line bg-bg p-5", className)}>{children}</section>;
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "primary" | "success" | "warning" | "danger" | "accent";
  children: ReactNode;
}) {
  const map = {
    neutral: "bg-surface-2 text-ink",
    primary: "bg-primary/12 text-primary",
    success: "bg-success/12 text-success",
    warning: "bg-warning/18 text-ink",
    danger: "bg-danger/12 text-danger",
    accent: "bg-accent/12 text-accent",
  }[tone];
  return <span className={cn("inline-flex items-center h-6 px-2 rounded-full text-xs font-medium", map)}>{children}</span>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
      <div className="max-w-[65ch]">
        <h1 className="text-[1.75rem] font-semibold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({
  title,
  body,
  action,
  compact,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-dashed border-line text-center",
        compact ? "px-4 py-8" : "px-6 py-14",
      )}
    >
      <h2 className={cn("font-semibold", compact ? "text-base" : "text-lg")}>{title}</h2>
      <p className={cn("mt-2 text-muted mx-auto", compact ? "text-sm max-w-sm" : "max-w-md")}>{body}</p>
      {action ? <div className="mt-5 flex justify-center gap-2 flex-wrap">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[8px] bg-surface-2", className)} />;
}

export function DeskLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

export function Avatar({ name, hue, size = 36 }: { name: string; hue: number; size?: number }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden
      className="inline-flex items-center justify-center rounded-full text-xs font-semibold text-white"
      style={{
        width: size,
        height: size,
        background: `oklch(0.42 0.12 ${hue})`,
      }}
    >
      {initials}
    </span>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-[10px] border border-line bg-bg p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-[1.375rem] font-semibold tabular tracking-tight font-mono">{value}</p>
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "ok"; children: ReactNode }) {
  const map = {
    info: "bg-surface-2 text-ink",
    error: "bg-danger/10 text-danger",
    ok: "bg-success/10 text-success",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-[8px] px-3 py-2 text-sm", map)}>
      {children}
    </div>
  );
}
