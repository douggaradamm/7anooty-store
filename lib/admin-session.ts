import "server-only";

import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export type AdminAccessRole = "admin" | "killswitch";

const COOKIE_NAME = "7anooty_admin_access";
const SESSION_SECONDS = 8 * 60 * 60;

function sessionKey() {
  const adminCode = process.env.ADMIN_ACCESS_CODE;
  const killswitchCode = process.env.KILLSWITCH_ACCESS_CODE;
  if (!adminCode || !killswitchCode) return null;
  return createHmac("sha256", adminCode).update(killswitchCode).digest();
}

function signature(payload: string, key: Buffer) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function matchesAccessCode(input: string, expected: string | undefined) {
  if (!expected || !input) return false;
  const left = createHash("sha256").update(input).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

export async function setAdminSession(role: AdminAccessRole) {
  const key = sessionKey();
  if (!key) throw new Error("Admin access codes are not configured.");
  const expiresAt = Date.now() + SESSION_SECONDS * 1000;
  const payload = `${role}.${expiresAt}`;
  const value = `${payload}.${signature(payload, key)}`;
  const jar = await cookies();
  jar.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearAdminSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getAdminRole(): Promise<AdminAccessRole | null> {
  const key = sessionKey();
  if (!key) return null;
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return null;
  const [role, expiry, suppliedSignature] = value.split(".");
  if ((role !== "admin" && role !== "killswitch") || !expiry || !suppliedSignature) return null;
  const expiresAt = Number(expiry);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
  const payload = `${role}.${expiry}`;
  const expected = Buffer.from(signature(payload, key), "base64url");
  const supplied = Buffer.from(suppliedSignature, "base64url");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return role;
}

