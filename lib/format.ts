import type { AssignmentStatus, AttendanceStatus, QuizMode, Role } from "./types";

export function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function fmtDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function fmtTime(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function daysUntil(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.ceil(ms / 86400000);
}

export function urgency(dueAt: string): "overdue" | "soon" | "week" | "later" {
  const d = daysUntil(dueAt);
  if (d < 0) return "overdue";
  if (d <= 2) return "soon";
  if (d <= 7) return "week";
  return "later";
}

export function assignmentLabel(status: AssignmentStatus, late?: boolean) {
  if (status === "graded") return late ? "Graded (late)" : "Graded";
  if (status === "late") return "Late";
  if (status === "submitted") return late ? "Submitted late" : "Submitted";
  return "Not started";
}

export function quizModeLabel(mode: QuizMode) {
  return {
    practice: "Practice",
    timed: "Timed",
    graded: "Graded",
    adaptive: "Adaptive",
  }[mode];
}

export function attemptStatusLabel(status: string) {
  if (status === "in_progress") return "In progress";
  if (status === "submitted") return "Submitted";
  if (status === "graded") return "Graded";
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function roleLabel(role: Role) {
  return role[0].toUpperCase() + role.slice(1);
}

export function attendanceLabel(status: AttendanceStatus) {
  return status[0].toUpperCase() + status.slice(1);
}

export function percent(n: number, d: number) {
  if (!d) return 0;
  return Math.round((n / d) * 1000) / 10;
}

export function letterGrade(score: number, max: number) {
  const p = (score / max) * 100;
  if (p >= 90) return "A";
  if (p >= 80) return "B";
  if (p >= 70) return "C";
  if (p >= 60) return "D";
  return "F";
}

export function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}
