"use server";

import { revalidatePath } from "next/cache";
import { requireRole, hashPassword } from "./auth";
import { nid, nowIso, writeDb } from "./store";
import type { ActionState } from "./actions-auth";
import type { Role } from "./types";

function revAdmin() {
  revalidatePath("/admin", "layout");
  revalidatePath("/student", "layout");
  revalidatePath("/teacher", "layout");
  revalidatePath("/", "layout");
}

export async function saveUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user: actor } = await requireRole(["admin"]);
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "student") as Role;
  const phone = String(formData.get("phone") ?? "");
  const bio = String(formData.get("bio") ?? "");
  const active = formData.get("active") === "on";
  const password = String(formData.get("password") ?? "");
  if (name.length < 2) return { fieldErrors: { name: "Name is required." } };
  if (!email.includes("@")) return { fieldErrors: { email: "Valid email required." } };
  if (!["student", "teacher", "admin"].includes(role)) return { error: "Invalid role." };
  if (!id && password.length < 8) return { fieldErrors: { password: "Password must be at least 8 characters." } };

  const result = await writeDb(async (db) => {
    if (id) {
      const row = db.users.find((u) => u.id === id);
      if (!row) return { error: "User not found." };
      if (db.users.some((u) => u.email === email && u.id !== id)) return { error: "Email already in use." };
      row.name = name;
      row.email = email;
      row.role = role;
      row.phone = phone;
      row.bio = bio;
      row.active = active;
      if (password) row.passwordHash = await hashPassword(password);
      db.audit.push({ id: nid("aud"), at: nowIso(), actorId: actor.id, action: "user.update", detail: `${name} (${role})` });
      return { ok: "User updated." };
    }
    if (db.users.some((u) => u.email === email)) return { error: "Email already in use." };
    db.users.push({
      id: nid("usr"),
      email,
      passwordHash: await hashPassword(password),
      name,
      role,
      avatarHue: Math.floor(Math.random() * 360),
      phone,
      bio,
      active,
      createdAt: nowIso(),
    });
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: actor.id, action: "user.create", detail: `${name} (${role})` });
    return { ok: "User created." };
  });
  revAdmin();
  return result;
}

export async function deleteUser(id: string) {
  const { user: actor } = await requireRole(["admin"]);
  if (id === actor.id) return { error: "You cannot delete your own account." };
  await writeDb((db) => {
    db.users = db.users.filter((u) => u.id !== id);
    db.enrollments = db.enrollments.filter((e) => e.studentId !== id);
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: actor.id, action: "user.delete", detail: id });
  });
  revAdmin();
  return { ok: "User deleted." };
}

export async function bulkDeactivate(ids: string[]) {
  const { user: actor } = await requireRole(["admin"]);
  await writeDb((db) => {
    db.users.forEach((u) => {
      if (ids.includes(u.id) && u.id !== actor.id) u.active = false;
    });
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: actor.id, action: "user.bulk-deactivate", detail: ids.join(",") });
  });
  revAdmin();
  return { ok: `Deactivated ${ids.length} accounts.` };
}

export async function importUsersCsv(text: string): Promise<ActionState> {
  const { user: actor } = await requireRole(["admin"]);
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const header = lines.shift();
  if (!header) return { error: "CSV is empty." };
  const cols = header.split(",").map((c) => c.trim().toLowerCase());
  const need = ["name", "email", "role"];
  if (need.some((n) => !cols.includes(n))) return { error: "CSV needs name, email, role columns." };
  let added = 0;
  await writeDb(async (db) => {
    const hash = await hashPassword("nsacademy");
    for (const line of lines) {
      const parts = line.split(",").map((p) => p.trim().replace(/^"|"$/g, ""));
      const rec: Record<string, string> = {};
      cols.forEach((c, i) => (rec[c] = parts[i] ?? ""));
      if (!rec.email || db.users.some((u) => u.email.toLowerCase() === rec.email.toLowerCase())) continue;
      const role = (["student", "teacher", "admin"].includes(rec.role) ? rec.role : "student") as Role;
      db.users.push({
        id: nid("usr"),
        email: rec.email.toLowerCase(),
        passwordHash: hash,
        name: rec.name || rec.email,
        role,
        avatarHue: Math.floor(Math.random() * 360),
        phone: rec.phone ?? "",
        bio: "",
        active: true,
        createdAt: nowIso(),
      });
      added += 1;
    }
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: actor.id, action: "user.csv-import", detail: `${added} rows` });
  });
  revAdmin();
  return { ok: `Imported ${added} users. Default password is nsacademy.` };
}

export async function enrollStudent(studentId: string, courseId: string) {
  const { user } = await requireRole(["admin"]);
  await writeDb((db) => {
    if (db.enrollments.some((e) => e.studentId === studentId && e.courseId === courseId)) return;
    db.enrollments.push({ id: nid("enr"), studentId, courseId, enrolledAt: nowIso() });
    const course = db.courses.find((c) => c.id === courseId);
    db.notifications.push({
      id: nid("nt"),
      userId: studentId,
      title: `Enrolled: ${course?.title ?? "course"}`,
      body: "This course is now on your desk.",
      href: `/student/courses/${courseId}`,
      type: "system",
      read: false,
      createdAt: nowIso(),
    });
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: user.id, action: "enroll", detail: `${studentId} → ${courseId}` });
  });
  revAdmin();
}

export async function unenrollStudent(studentId: string, courseId: string) {
  await requireRole(["admin"]);
  await writeDb((db) => {
    db.enrollments = db.enrollments.filter((e) => !(e.studentId === studentId && e.courseId === courseId));
  });
  revAdmin();
}

export async function assignTeacher(courseId: string, teacherId: string) {
  const { user } = await requireRole(["admin"]);
  await writeDb((db) => {
    const c = db.courses.find((x) => x.id === courseId);
    if (c) c.teacherId = teacherId;
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: user.id, action: "course.assign-teacher", detail: `${courseId} → ${teacherId}` });
  });
  revAdmin();
}

export async function saveCourse(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { user } = await requireRole(["admin"]);
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase().replace(/\s+/g, "-");
  const description = String(formData.get("description") ?? "").trim();
  const publicBlurb = String(formData.get("publicBlurb") ?? "").trim();
  const subjectId = String(formData.get("subjectId") ?? "");
  const teacherId = String(formData.get("teacherId") ?? "");
  const batchId = String(formData.get("batchId") ?? "");
  const scheduleLabel = String(formData.get("scheduleLabel") ?? "");
  const published = formData.get("published") === "on";
  const cover = String(formData.get("cover") ?? "/images/course-physics.png");
  if (title.length < 3) return { fieldErrors: { title: "Title is required." } };
  if (!slug) return { fieldErrors: { slug: "Slug is required." } };
  await writeDb((db) => {
    if (id) {
      const row = db.courses.find((c) => c.id === id);
      if (row) Object.assign(row, { title, slug, description, publicBlurb, subjectId, teacherId, batchId, scheduleLabel, published, cover });
    } else {
      db.courses.push({
        id: nid("crs"),
        slug,
        title,
        description,
        publicBlurb,
        subjectId,
        teacherId,
        batchId,
        cover,
        published,
        scheduleLabel,
      });
    }
    db.audit.push({ id: nid("aud"), at: nowIso(), actorId: user.id, action: "course.save", detail: title });
  });
  revAdmin();
  return { ok: "Course saved." };
}

export async function saveSubject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole(["admin"]);
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const description = String(formData.get("description") ?? "").trim();
  if (name.length < 2) return { fieldErrors: { name: "Name is required." } };
  await writeDb((db) => {
    if (id) {
      const row = db.subjects.find((s) => s.id === id);
      if (row) Object.assign(row, { name, code, description });
    } else {
      db.subjects.push({ id: nid("sub"), name, code, description });
    }
  });
  revAdmin();
  return { ok: "Subject saved." };
}

export async function saveSession(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole(["admin", "teacher"]);
  const id = String(formData.get("id") ?? "");
  const courseId = String(formData.get("courseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const startsAt = new Date(String(formData.get("startsAt") ?? "")).toISOString();
  const endsAt = new Date(String(formData.get("endsAt") ?? "")).toISOString();
  const room = String(formData.get("room") ?? "");
  const notes = String(formData.get("notes") ?? "");
  if (title.length < 3) return { fieldErrors: { title: "Title is required." } };
  await writeDb((db) => {
    if (id) {
      const row = db.sessions.find((s) => s.id === id);
      if (row) Object.assign(row, { courseId, title, startsAt, endsAt, room, notes });
    } else {
      db.sessions.push({ id: nid("ses"), courseId, title, startsAt, endsAt, room, notes });
    }
  });
  revAdmin();
  return { ok: "Session saved." };
}

export async function saveSite(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole(["admin"]);
  await writeDb((db) => {
    db.site.heroEyebrow = String(formData.get("heroEyebrow") ?? "");
    db.site.heroTitle = String(formData.get("heroTitle") ?? "");
    db.site.heroBody = String(formData.get("heroBody") ?? "");
    db.site.aboutTitle = String(formData.get("aboutTitle") ?? "");
    db.site.aboutBody = String(formData.get("aboutBody") ?? "");
    db.site.contactEmail = String(formData.get("contactEmail") ?? "");
    db.site.contactPhone = String(formData.get("contactPhone") ?? "");
    db.site.contactAddress = String(formData.get("contactAddress") ?? "");
    db.site.academyName = String(formData.get("academyName") ?? "NS Academy");
  });
  revAdmin();
  return { ok: "Public site copy saved." };
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireRole(["admin"]);
  await writeDb((db) => {
    db.settings.brandTagline = String(formData.get("brandTagline") ?? "");
    db.settings.aiSystemPrompt = String(formData.get("aiSystemPrompt") ?? "");
    db.settings.aiAllowedTopics = String(formData.get("aiAllowedTopics") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    db.settings.aiDailyLimit = Number(formData.get("aiDailyLimit") ?? 40);
  });
  revAdmin();
  return { ok: "Settings saved." };
}

export async function saveAiConfig(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return saveSettings(_prev, formData);
}

export async function contactAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const topic = String(formData.get("topic") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  if (name.length < 2) return { fieldErrors: { name: "Name is required." } };
  if (!email.includes("@")) return { fieldErrors: { email: "Valid email required." } };
  if (message.length < 12) return { fieldErrors: { message: "Write at least a sentence." } };
  await writeDb((db) => {
    db.contacts.push({
      id: nid("ct"),
      name,
      email,
      topic: topic || "General",
      message,
      createdAt: nowIso(),
      handled: false,
    });
    db.users
      .filter((u) => u.role === "admin")
      .forEach((u) => {
        db.notifications.push({
          id: nid("nt"),
          userId: u.id,
          title: `Contact: ${topic || "General"}`,
          body: `${name} wrote in.`,
          href: "/admin/content",
          type: "system",
          read: false,
          createdAt: nowIso(),
        });
      });
  });
  return { ok: "Message received. The desk will reply by email." };
}
