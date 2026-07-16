import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

interface AdminSessionPayload {
  role: "admin";
}

export async function createAdminSessionCookie() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");

  const token = jwt.sign({ role: "admin" } satisfies AdminSessionPayload, secret, {
    expiresIn: SESSION_TTL_SECONDS,
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", { path: "/", maxAge: 0 });
}

export function verifyAdminSessionFromCookieValue(value: string | undefined): boolean {
  if (!value) return false;
  const secret = process.env.JWT_SECRET;
  if (!secret) return false;
  try {
    const payload = jwt.verify(value, secret) as AdminSessionPayload;
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function isAdminAuthed(): Promise<boolean> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionFromCookieValue(cookie);
}
