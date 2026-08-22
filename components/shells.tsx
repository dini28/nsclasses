"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  Books,
  CalendarBlank,
  ChartLine,
  ChalkboardTeacher,
  ChatCircleDots,
  ClipboardText,
  Exam,
  Gear,
  House,
  List,
  Megaphone,
  Notebook,
  SignOut,
  Student,
  Users,
  X,
  ArrowRight,
  EnvelopeSimple,
  GraduationCap,
  Info,
  SignIn,
  UserCircle,
} from "@phosphor-icons/react";
import { Avatar, Button, cn } from "./ui";
import type { Role } from "@/lib/types";
import { logoutAction } from "@/lib/actions-auth";

type Item = { href: string; label: string; icon: typeof House };
type NavGroup = { label?: string; items: Item[] };

const studentGroups: NavGroup[] = [
  {
    label: "Study Desk",
    items: [
      { href: "/student", label: "Overview", icon: House },
      { href: "/student/assignments", label: "Assignments", icon: ClipboardText },
      { href: "/student/quizzes", label: "Quizzes", icon: Exam },
      { href: "/student/courses", label: "My Courses", icon: Books },
      { href: "/student/notes", label: "Study Notes", icon: Notebook },
      { href: "/student/assistant", label: "AI Tutor", icon: ChatCircleDots },
    ],
  },
  {
    label: "Academic Progress",
    items: [
      { href: "/student/attendance", label: "Attendance", icon: CalendarBlank },
      { href: "/student/progress", label: "Performance", icon: ChartLine },
      { href: "/student/notifications", label: "Notifications", icon: Bell },
      { href: "/student/profile", label: "My Profile", icon: Gear },
    ],
  },
];

const teacherGroups: NavGroup[] = [
  {
    label: "Faculty Desk",
    items: [
      { href: "/teacher", label: "Overview", icon: House },
      { href: "/teacher/grading", label: "Grading Queue", icon: Exam },
      { href: "/teacher/assignments", label: "Assignments", icon: ClipboardText },
      { href: "/teacher/classes", label: "Courses & Batches", icon: ChalkboardTeacher },
      { href: "/teacher/notes", label: "Course Notes", icon: Notebook },
      { href: "/teacher/quizzes", label: "Quiz Manager", icon: Exam },
    ],
  },
  {
    label: "Management",
    items: [
      { href: "/teacher/attendance", label: "Attendance Record", icon: CalendarBlank },
      { href: "/teacher/students", label: "Student Roster", icon: Student },
      { href: "/teacher/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
];

const adminGroups: NavGroup[] = [
  { items: [{ href: "/admin", label: "Overview", icon: House }] },
  {
    label: "People",
    items: [
      { href: "/admin/students", label: "Students", icon: Student },
      { href: "/admin/teachers", label: "Teachers", icon: Users },
    ],
  },
  {
    label: "Academics",
    items: [
      { href: "/admin/courses", label: "Courses", icon: Books },
      { href: "/admin/subjects", label: "Subjects", icon: Notebook },
      { href: "/admin/schedule", label: "Schedule", icon: CalendarBlank },
    ],
  },
  {
    label: "Curriculum & Work",
    items: [
      { href: "/admin/assignments", label: "Assignments", icon: ClipboardText },
      { href: "/admin/submissions", label: "Submissions", icon: Exam },
      { href: "/admin/notes", label: "Notes Bank", icon: Notebook },
      { href: "/admin/quizzes", label: "Quizzes", icon: Books },
      { href: "/admin/questions", label: "Question Bank", icon: ChatCircleDots },
      { href: "/admin/attendance", label: "Attendance", icon: CalendarBlank },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "Institution Ops",
    items: [
      { href: "/admin/assistant", label: "Assistant Config", icon: Gear },
      { href: "/admin/analytics", label: "Analytics", icon: ChartLine },
      { href: "/admin/content", label: "Public Site Content", icon: Megaphone },
      { href: "/admin/settings", label: "Settings", icon: Gear },
    ],
  },
];

const studentNav: Item[] = studentGroups.flatMap((g) => g.items);
const teacherNav: Item[] = teacherGroups.flatMap((g) => g.items);
const adminNav: Item[] = adminGroups.flatMap((g) => g.items);

export function navFor(role: Role) {
  if (role === "admin") return adminNav;
  if (role === "teacher") return teacherNav;
  return studentNav;
}

function groupsFor(role: Role): NavGroup[] {
  if (role === "admin") return adminGroups;
  if (role === "teacher") return teacherGroups;
  return studentGroups;
}

export function AppShell({
  role,
  name,
  hue,
  unread,
  academy,
  children,
}: {
  role: Role;
  name: string;
  hue: number;
  unread: number;
  academy: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups = groupsFor(role);
  const deskLabel =
    role === "admin" ? "Admin Console" : role === "teacher" ? "Faculty Desk" : "Student Desk";

  function active(href: string) {
    if (href === "/student" || href === "/teacher" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  const renderNav = (
    <nav aria-label="Desk Navigation" className="flex flex-col gap-5">
      {groups.map((group, gi) => (
        <div key={group.label ?? `g-${gi}`} className="flex flex-col gap-1">
          {group.label ? (
            <p className="px-3 pt-1 pb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted/90">
              {group.label}
            </p>
          ) : null}
          {group.items.map((item) => {
            const Icon = item.icon;
            const on = active(item.href);
            const isNotifications = item.href.endsWith("/notifications");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 h-9.5 px-3 rounded-[8px] text-sm font-medium transition-colors",
                  on
                    ? "bg-primary text-on-primary shadow-xs"
                    : "text-ink hover:bg-surface-2/80 hover:text-primary"
                )}
                aria-current={on ? "page" : undefined}
              >
                <Icon size={18} weight={on ? "fill" : "regular"} className="shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {isNotifications && unread > 0 ? (
                  <span
                    className={cn(
                      "tabular text-xs font-mono px-2 py-0.5 rounded-full font-semibold",
                      on ? "bg-white/20 text-white" : "bg-primary/12 text-primary"
                    )}
                  >
                    {unread}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-[100dvh] bg-bg lg:grid lg:grid-cols-[252px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:border-r lg:border-line lg:bg-surface/70 lg:sticky lg:top-0 lg:h-[100dvh]">
        {/* Brand Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary font-bold text-sm shadow-xs transition-transform group-hover:scale-105 font-logo">
              {academy.charAt(0) || "N"}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-lg tracking-wide text-ink truncate group-hover:text-primary transition-colors font-logo">
                {academy}
              </span>
              <span className="text-[10px] font-mono text-muted uppercase tracking-wider">
                {deskLabel}
              </span>
            </div>
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">{renderNav}</div>

        {/* User Card & Sign Out */}
        <div className="p-3 border-t border-line bg-surface/40 flex items-center gap-3">
          <Avatar name={name} hue={hue} size={36} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate text-ink">{name}</p>
            <p className="text-xs text-muted capitalize leading-none mt-0.5">{role}</p>
          </div>
          <form action={logoutAction}>
            <Button
              variant="ghost"
              type="submit"
              aria-label="Sign out"
              className="h-8 w-8 p-0 inline-flex items-center justify-center rounded-md text-muted hover:text-danger hover:bg-danger/10 transition-colors"
            >
              <SignOut size={17} />
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Column */}
      <div className="min-w-0 flex flex-col">
        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 border-b border-line bg-bg/95 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-surface-2 transition-colors cursor-pointer"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
            </button>
            <span className="font-bold text-base truncate font-logo">{academy}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted uppercase hidden sm:inline">
              {deskLabel}
            </span>
            <Avatar name={name} hue={hue} size={30} />
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {open ? (
          <div
            id="mobile-nav"
            className="lg:hidden fixed left-0 right-0 top-14 bottom-0 z-40 bg-bg overflow-y-auto border-b border-line p-5 flex flex-col justify-between"
          >
            <div className="space-y-4">{renderNav}</div>
            <div className="mt-8 pt-4 border-t border-line flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={name} hue={hue} size={34} />
                <div>
                  <p className="text-sm font-semibold text-ink">{name}</p>
                  <p className="text-xs text-muted capitalize">{role}</p>
                </div>
              </div>
              <form action={logoutAction}>
                <Button variant="secondary" type="submit" className="h-9 text-xs">
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        ) : null}

        {/* Main Dashboard Content Area */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PublicHeader({ academy, signedIn }: { academy: string; signedIn?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: "Home", icon: House },
    { href: "/about", label: "About", icon: Info },
    { href: "/courses", label: "Courses", icon: Books },
    { href: "/contact", label: "Contact", icon: EnvelopeSimple },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const isCurrent = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-line/80 bg-bg/95 transition-colors",
        !open && "backdrop-blur-md"
      )}
    >
      <div className="mx-auto max-w-[1120px] h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand Emblem & Name */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1 py-1 -ml-1"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary font-bold text-base shadow-xs transition-transform duration-150 group-hover:scale-105 font-logo">
            {academy.charAt(0) || "N"}
          </span>
          <div className="flex flex-col">
            <span className="font-bold text-xl sm:text-2xl tracking-wide text-ink group-hover:text-primary transition-colors leading-tight font-logo">
              {academy}
            </span>
            <span className="text-[10px] font-mono tracking-wider text-muted uppercase hidden sm:block leading-tight">
              Faculty Coaching
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-surface/60 border border-line/70 p-1 rounded-full text-sm shadow-xs" aria-label="Primary">
          {links.map((l) => {
            const active = isCurrent(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-sm transition-all duration-150 font-medium",
                  active
                    ? "bg-primary text-on-primary shadow-xs"
                    : "text-ink hover:text-primary hover:bg-surface-2/80"
                )}
                aria-current={active ? "page" : undefined}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-2.5">
          {signedIn ? (
            <Link
              href={signedIn}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-primary/10 hover:bg-primary/15 text-primary text-sm font-medium transition-colors border border-primary/20"
            >
              <UserCircle size={17} weight="bold" />
              <span>Open desk</span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-ink hover:text-primary hover:bg-surface text-sm font-medium transition-colors border border-transparent hover:border-line"
              >
                <SignIn size={16} />
                <span>Sign in</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-primary hover:bg-primary-hover text-on-primary text-sm font-medium shadow-xs transition-all active:scale-[0.97]"
              >
                Apply Now
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger Button */}
        <button
          type="button"
          className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-surface-2 transition-colors cursor-pointer"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="public-mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
        </button>
      </div>

      {/* Mobile Backdrop & Drawer */}
      {open && (
        <div
          id="public-mobile-nav"
          className="md:hidden fixed left-0 right-0 top-16 h-[calc(100dvh-4rem)] z-50 bg-bg overflow-y-auto border-t border-line flex flex-col justify-between p-6 shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted px-3 pb-1">
              Menu Navigation
            </p>
            {links.map((l) => {
              const active = isCurrent(l.href);
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3.5 h-12 rounded-lg px-3.5 text-base transition-colors",
                    active
                      ? "bg-primary text-on-primary font-semibold"
                      : "text-ink hover:bg-surface"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={20} weight={active ? "fill" : "regular"} />
                  <span>{l.label}</span>
                </Link>
              );
            })}

            <div className="mt-6 pt-6 border-t border-line flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted px-1">
                Portal Access
              </p>
              {signedIn ? (
                <Link
                  href={signedIn}
                  onClick={() => setOpen(false)}
                  className="h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-on-primary text-sm font-semibold shadow-xs"
                >
                  <UserCircle size={18} weight="bold" />
                  <span>Open desk</span>
                  <ArrowRight size={15} />
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-surface text-ink text-sm font-semibold hover:bg-surface-2"
                  >
                    <SignIn size={17} />
                    <span>Sign in</span>
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="h-11 inline-flex items-center justify-center rounded-lg bg-primary text-on-primary text-sm font-semibold shadow-xs hover:bg-primary-hover"
                  >
                    Apply Now
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick info snippet in mobile drawer */}
          <div className="mt-8 pt-6 border-t border-line/60 text-xs text-muted space-y-1">
            <p className="font-semibold text-ink">{academy}</p>
            <p>Faculty Desk Coaching & Academic Foundation</p>
          </div>
        </div>
      )}
    </header>
  );
}
