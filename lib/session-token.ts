import { SignJWT, jwtVerify } from "jose";
import type { Role, User } from "./types";

export const SESSION_COOKIE = "ns_academy_session";

const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "ns-academy-demo-session-key-change-in-production",
);

export type Session = {
  userId: string;
  email: string;
  name: string;
  role: Role;
};

export async function signSession(user: User) {
  return new SignJWT({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "student" && payload.role !== "teacher" && payload.role !== "admin")
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function homeFor(role: Role) {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  return "/student";
}
