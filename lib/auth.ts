import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "adm_session";

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || "dev-secret";
}

function sign(value: string): string {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

export function makeSession(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12h
  const raw = `admin.${exp}`;
  return `${raw}.${sign(raw)}`;
}

export function verifySession(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [who, exp, sig] = parts;
  const expected = sign(`${who}.${exp}`);
  if (sig !== expected) return false;
  if (Number(exp) < Date.now()) return false;
  return who === "admin";
}

export function isAdminRequest(): boolean {
  const token = cookies().get(COOKIE)?.value;
  return verifySession(token);
}

export function checkPassword(pw: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || !pw) return false;
  const a = Buffer.from(pw);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const SESSION_COOKIE = COOKIE;
