import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import type { Role } from "./types";
import { readDb } from "./store";
import {
  SESSION_COOKIE,
  homeFor,
  signSession,
  verifyToken,
  type Session,
} from "./session-token";

export { signSession, verifyToken, homeFor, SESSION_COOKIE };
export type { Session };

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export async function checkPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await readDb((db) => db.users.find((u) => u.id === session.userId && u.active));
  if (!user) {
    await clearSessionCookie();
    redirect("/login");
  }
  return { session, user };
}

export async function requireRole(roles: Role[]) {
  const { session, user } = await requireSession();
  if (!roles.includes(session.role)) {
    redirect(`/unauthorized?need=${roles.join(",")}&have=${session.role}`);
  }
  return { session, user };
}
