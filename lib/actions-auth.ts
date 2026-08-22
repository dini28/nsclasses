"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { loginSchema, registerSchema } from "./validation";
import {
  checkPassword,
  clearSessionCookie,
  hashPassword,
  homeFor,
  setSessionCookie,
  signSession,
  getSession,
} from "./auth";
import { nid, nowIso, readDb, writeDb } from "./store";
import type { Role } from "./types";

export type ActionState = { error?: string; fieldErrors?: Record<string, string>; ok?: string; resetLink?: string };

function flatten(error: ReturnType<typeof loginSchema.safeParse>["error"]) {
  const fieldErrors: Record<string, string> = {};
  if (!error) return fieldErrors;
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return { fieldErrors: flatten(parsed.error) };

  const user = await readDb((db) => db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()));
  if (!user || !user.active) return { error: "No active account matches that email." };
  const ok = await checkPassword(parsed.data.password, user.passwordHash);
  if (!ok) return { error: "Email and password do not match." };

  const token = await signSession(user);
  await setSessionCookie(token);
  const next = String(formData.get("next") ?? "");
  const dest = next.startsWith("/") && !next.startsWith("//") ? next : homeFor(user.role);
  redirect(dest);
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) return { fieldErrors: flatten(parsed.error) };

  const user = await writeDb(async (db) => {
    if (db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      return { error: "That email is already registered." } as const;
    }
    const nu = {
      id: nid("usr"),
      email: parsed.data.email.toLowerCase(),
      passwordHash: await hashPassword(parsed.data.password),
      name: parsed.data.name.trim(),
      role: "student" as Role,
      avatarHue: Math.floor(Math.random() * 360),
      phone: "",
      bio: "",
      active: true,
      createdAt: nowIso(),
    };
    db.users.push(nu);
    db.notifications.push({
      id: nid("nt"),
      userId: nu.id,
      title: "Welcome to NS Academy",
      body: "Your desk is empty until an admin enrols you in a course. You can still update your profile.",
      href: "/student/profile",
      type: "system",
      read: false,
      createdAt: nowIso(),
    });
    db.audit.push({
      id: nid("aud"),
      at: nowIso(),
      actorId: nu.id,
      action: "auth.register",
      detail: `${nu.name} registered`,
    });
    return { user: nu } as const;
  });

  if ("error" in user) return { error: user.error };
  const token = await signSession(user.user);
  await setSessionCookie(token);
  redirect("/student");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}

export async function forgotAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email.includes("@")) return { fieldErrors: { email: "Enter a valid email." } };
  const result = await writeDb((db) => {
    const user = db.users.find((u) => u.email.toLowerCase() === email && u.active);
    if (!user) return null;
    const token = nid("rst");
    db.resetTokens = db.resetTokens.filter((t) => t.userId !== user.id);
    db.resetTokens.push({
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    });
    return token;
  });
  if (!result) {
    return { ok: "If that email is on file, a reset link is ready. This demo does not send email." };
  }
  return {
    ok: "This demo does not send email. Use the reset link below. It expires in one hour.",
    resetLink: `/reset-password?token=${result}`,
  };
}

export async function resetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { fieldErrors: { password: "Password must be at least 8 characters." } };
  if (password !== confirm) return { fieldErrors: { confirm: "Passwords do not match." } };

  const result = await writeDb(async (db) => {
    const row = db.resetTokens.find((t) => t.token === token);
    if (!row || new Date(row.expiresAt) < new Date()) return { error: "This reset link is invalid or expired." };
    const user = db.users.find((u) => u.id === row.userId);
    if (!user) return { error: "Account not found." };
    user.passwordHash = await hashPassword(password);
    db.resetTokens = db.resetTokens.filter((t) => t.token !== token);
    return { ok: true as const };
  });
  if ("error" in result) return { error: result.error };
  return { ok: "Password updated. You can sign in." };
}

export async function currentSession() {
  return getSession();
}
