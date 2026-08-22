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
} from "@phosphor-icons/react";
import { Avatar, Button, cn } from "./ui";
import type { Role } from "@/lib/types";
import { logoutAction } from "@/lib/actions-auth";

type Item = { href: string; label: string; icon: typeof House };
type NavGroup = { label?: string; items: Item[] };

const studentNav: Item[] = [
  { href: "/student", label: "Home", icon: House },
  { href: "/student/assignments", label: "Assignments", icon: ClipboardText },
  { href: "/student/quizzes", label: "Quizzes", icon: Exam },
  { href: "/student/courses", label: "Courses", icon: Books },
  { href: "/student/notes", label: "Notes", icon: Notebook },
  { href: "/student/assistant", label: "Assistant", icon: ChatCircleDots },
  { href: "/student/attendance", label: "Attendance", icon: CalendarBlank },
  { href: "/student/progress", label: "Progress", icon: ChartLine },
  { href: "/student/notifications", label: "Notifications", icon: Bell },
  { href: "/student/profile", label: "Profile", icon: Gear },
];

const teacherNav: Item[] = [
  { href: "/teacher", label: "Home", icon: House },
  { href: "/teacher/grading", label: "Grading", icon: Exam },
  { href: "/teacher/assignments", label: "Assignments", icon: ClipboardText },
  { href: "/teacher/classes", label: "Courses", icon: ChalkboardTeacher },
  { href: "/teacher/notes", label: "Notes", icon: Notebook },
  { href: "/teacher/quizzes", label: "Quizzes", icon: Exam },
  { href: "/teacher/attendance", label: "Attendance", icon: CalendarBlank },
  { href: "/teacher/students", label: "Students", icon: Student },
  { href: "/teacher/announcements", label: "Announcements", icon: Megaphone },
];

const adminGroups: NavGroup[] = [
  { items: [{ href: "/admin", label: "Home", icon: House }] },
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
    label: "Work",
    items: [
      { href: "/admin/assignments", label: "Assignments", icon: ClipboardText },
      { href: "/admin/submissions", label: "Submissions", icon: Exam },
      { href: "/admin/notes", label: "Notes", icon: Notebook },
      { href: "/admin/quizzes", label: "Quizzes", icon: Books },
      { href: "/admin/questions", label: "Question bank", icon: ChatCircleDots },
      { href: "/admin/attendance", label: "Attendance", icon: CalendarBlank },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "Ops",
    items: [
      { href: "/admin/assistant", label: "Assistant settings", icon: Gear },
      { href: "/admin/analytics", label: "Analytics", icon: ChartLine },
      { href: "/admin/content", label: "Public site", icon: Megaphone },
      { href: "/admin/settings", label: "Settings", icon: Gear },
    ],
  },
];

const adminNav: Item[] = adminGroups.flatMap((g) => g.items);

export function navFor(role: Role) {
  if (role === "admin") return adminNav;
  if (role === "teacher") return teacherNav;
  return studentNav;
}

function groupsFor(role: Role): NavGroup[] {
  if (role === "admin") return adminGroups;
  if (role === "teacher") return [{ items: teacherNav }];
  return [{ items: studentNav }];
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
  const desk = role === "admin" ? "Admin desk" : role === "teacher" ? "Faculty desk" : "Student desk";

  function active(href: string) {
    if (href === "/student" || href === "/teacher" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  const nav = (
    <nav aria-label="Desk" className="flex flex-col gap-4">
      {groups.map((group, gi) => (
        <div key={group.label ?? `g-${gi}`} className="flex flex-col gap-1">
          {group.label ? (
            <p className="px-3 pt-1 pb-1 text-[0.6875rem] font-medium uppercase tracking-wider text-muted">{group.label}</p>
          ) : null}
          {group.items.map((item) => {
            const Icon = item.icon;
            const on = active(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 h-10 px-3 rounded-[8px] text-sm",
                  on ? "bg-primary text-on-primary" : "text-ink hover:bg-surface-2",
                )}
                aria-current={on ? "page" : undefined}
              >
                <Icon size={18} weight={on ? "fill" : "regular"} />
                <span className="flex-1">{item.label}</span>
                {item.href.endsWith("/notifications") && unread > 0 ? (
                  <span className="tabular text-xs font-mono">{unread}</span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-[100dvh] bg-bg lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="hidden lg:flex lg:flex-col lg:border-r lg:border-line lg:bg-surface lg:sticky lg:top-0 lg:h-[100dvh]">
        <div className="px-5 py-5 border-b border-line">
          <Link href="/" className="font-semibold tracking-tight">
            {academy}
          </Link>
          <p className="text-sm text-muted mt-1">{desk}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{nav}</div>
        <div className="p-3 border-t border-line flex items-center gap-3">
          <Avatar name={name} hue={hue} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{name}</p>
            <p className="text-xs text-muted capitalize">{role}</p>
          </div>
          <form action={logoutAction}>
            <Button variant="ghost" type="submit" aria-label="Sign out" className="px-2">
              <SignOut size={18} />
            </Button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="lg:hidden sticky top-0 z-20 flex items-center gap-3 h-14 px-4 border-b border-line bg-bg">
          <button
            type="button"
            className="h-10 w-10 inline-flex items-center justify-center rounded-[8px] hover:bg-surface-2"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <List size={20} />}
            <span className="sr-only">Menu</span>
          </button>
          <span className="font-semibold flex-1">{academy}</span>
          <Avatar name={name} hue={hue} size={32} />
        </header>
        {open ? (
          <div id="mobile-nav" className="lg:hidden border-b border-line bg-surface p-3 max-h-[70dvh] overflow-y-auto">
            {nav}
            <form action={logoutAction} className="mt-2">
              <Button variant="secondary" type="submit" className="w-full">
                Sign out
              </Button>
            </form>
          </div>
        ) : null}
        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8 max-w-[1200px]">{children}</main>
      </div>
    </div>
  );
}

export function PublicHeader({ academy, signedIn }: { academy: string; signedIn?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/courses", label: "Courses" },
    { href: "/contact", label: "Contact" },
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

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1120px] h-16 px-4 sm:px-6 flex items-center gap-6">
        <Link href="/" className="font-semibold tracking-tight">
          {academy}
        </Link>
        <nav className="hidden md:flex items-center gap-5 text-sm" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn("hover:text-primary", pathname === l.href ? "text-primary font-medium" : "text-ink")}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden md:flex items-center gap-2">
          {signedIn ? (
            <Link href={signedIn} className="text-sm font-medium text-primary">
              Open desk
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium px-3 h-10 inline-flex items-center">
                Sign in
              </Link>
              <Link
                href="/register"
                className="h-10 px-4 inline-flex items-center rounded-[8px] bg-primary text-on-primary text-sm font-medium"
              >
                Apply
              </Link>
            </>
          )}
        </div>
        <button
          type="button"
          className="ml-auto md:hidden h-10 w-10 inline-flex items-center justify-center rounded-[8px]"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="public-mobile-nav"
        >
          {open ? <X size={20} /> : <List size={20} />}
          <span className="sr-only">Menu</span>
        </button>
      </div>
      {open ? (
        <div
          id="public-mobile-nav"
          className="md:hidden fixed inset-0 top-16 z-30 bg-bg/96 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="mx-auto max-w-[1120px] px-4 py-6 flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "h-12 flex items-center text-base rounded-[8px] px-3",
                  pathname === l.href ? "bg-surface text-primary font-medium" : "text-ink",
                )}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-6 flex flex-col gap-3 border-t border-line pt-6">
              {signedIn ? (
                <Link
                  href={signedIn}
                  onClick={() => setOpen(false)}
                  className="h-10 inline-flex items-center justify-center rounded-[8px] bg-primary text-on-primary text-sm font-medium"
                >
                  Open desk
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="h-10 inline-flex items-center justify-center rounded-[8px] border border-line text-sm font-medium"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="h-10 inline-flex items-center justify-center rounded-[8px] bg-primary text-on-primary text-sm font-medium"
                  >
                    Apply
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
