import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, {
  message: "Passwords do not match.",
  path: ["confirm"],
});

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  phone: z.string().max(24).optional(),
  bio: z.string().max(400).optional(),
});

export const passwordChangeSchema = z.object({
  current: z.string().min(1, "Enter your current password."),
  next: z.string().min(8, "New password must be at least 8 characters."),
  confirm: z.string(),
}).refine((d) => d.next === d.confirm, {
  message: "Passwords do not match.",
  path: ["confirm"],
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required."),
  email: z.string().email("Enter a valid email."),
  topic: z.string().min(2, "Choose a topic."),
  message: z.string().min(12, "Write at least a sentence."),
});

export const assignmentSchema = z.object({
  title: z.string().min(3, "Title is required."),
  description: z.string().min(8, "Add a description."),
  courseId: z.string().min(1, "Pick a course."),
  dueAt: z.string().min(1, "Set a due date."),
  maxMarks: z.coerce.number().min(1).max(100),
});

export const gradeSchema = z.object({
  grade: z.coerce.number().min(0, "Grade cannot be negative."),
  feedback: z.string().min(4, "Write feedback the student can use."),
});

export const ALLOWED_UPLOAD = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
  "text/markdown",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
