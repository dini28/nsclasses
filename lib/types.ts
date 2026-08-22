export type Role = "student" | "teacher" | "admin";

export type AssignmentStatus = "not_started" | "submitted" | "graded" | "late";

export type QuizMode = "practice" | "timed" | "graded" | "adaptive";

export type QuestionType = "single" | "multi" | "truefalse";

export type Difficulty = "easy" | "medium" | "hard";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type MaterialType = "pdf" | "doc" | "video" | "image" | "link" | "notes";

export type NotificationType =
  | "assignment"
  | "grade"
  | "quiz"
  | "class"
  | "announcement"
  | "system";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  avatarHue: number;
  phone: string;
  bio: string;
  active: boolean;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface Term {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface Batch {
  id: string;
  name: string;
  termId: string;
  startDate: string;
  endDate: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  publicBlurb: string;
  subjectId: string;
  teacherId: string;
  batchId: string;
  cover: string;
  published: boolean;
  scheduleLabel: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

export interface ClassSession {
  id: string;
  courseId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  room: string;
  notes: string;
}

export interface Material {
  id: string;
  courseId: string;
  title: string;
  type: MaterialType;
  body: string;
  fileName: string;
  mime: string;
  tags: string[];
  version: number;
  uploadedBy: string;
  createdAt: string;
  url?: string;
  diskPath?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueAt: string;
  maxMarks: number;
  attachments: { name: string; body: string }[];
  published: boolean;
  createdBy: string;
  createdAt: string;
}

export interface SubmissionFile {
  name: string;
  mime: string;
  size: number;
  diskPath: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  files: SubmissionFile[];
  textNote: string;
  submittedAt: string;
  status: AssignmentStatus;
  grade: number | null;
  feedback: string;
  gradedBy: string | null;
  gradedAt: string | null;
  late: boolean;
}

export interface Question {
  id: string;
  quizId: string | null;
  inBank: boolean;
  type: QuestionType;
  prompt: string;
  options: string[];
  correct: number[];
  explanation: string;
  topic: string;
  difficulty: Difficulty;
  points: number;
  subjectId: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  mode: QuizMode;
  timeLimitMin: number | null;
  published: boolean;
  resultsReleased: boolean;
  questionIds: string[];
  createdBy: string;
  createdAt: string;
  pendingReview: boolean;
}

export interface AttemptAnswer {
  questionId: string;
  selected: number[];
}

export interface Attempt {
  id: string;
  quizId: string;
  studentId: string;
  answers: AttemptAnswer[];
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  maxScore: number;
  status: "in_progress" | "submitted" | "auto_submitted";
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  markedBy: string;
  markedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: "all" | "role" | "course" | "batch";
  targetId: string | null;
  authorId: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  href: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: string;
}

export interface ChatThread {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface PracticeItem {
  id: string;
  studentId: string;
  questionId: string;
  selected: number[];
  correct: boolean;
  at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  handled: boolean;
}

export interface ResetToken {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actorId: string;
  action: string;
  detail: string;
}

export interface SiteContent {
  heroEyebrow: string;
  heroTitle: string;
  heroBody: string;
  aboutTitle: string;
  aboutBody: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  academyName: string;
}

export interface PlatformSettings {
  gradingScale: { letter: string; min: number }[];
  aiSystemPrompt: string;
  aiAllowedTopics: string[];
  aiDailyLimit: number;
  emailTemplates: { id: string; name: string; subject: string; body: string }[];
  brandTagline: string;
}

export interface DB {
  users: User[];
  subjects: Subject[];
  terms: Term[];
  batches: Batch[];
  courses: Course[];
  enrollments: Enrollment[];
  sessions: ClassSession[];
  materials: Material[];
  assignments: Assignment[];
  submissions: Submission[];
  questions: Question[];
  quizzes: Quiz[];
  attempts: Attempt[];
  attendance: AttendanceRecord[];
  announcements: Announcement[];
  notifications: AppNotification[];
  threads: ChatThread[];
  practice: PracticeItem[];
  contacts: ContactMessage[];
  resetTokens: ResetToken[];
  audit: AuditEvent[];
  site: SiteContent;
  settings: PlatformSettings;
  aiUsage: { userId: string; date: string; count: number }[];
}
