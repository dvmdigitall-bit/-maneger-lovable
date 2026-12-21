import { NextResponse } from "next/server";
import { checkPassword, makeSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  let pw = "";
  try {
    const body = await req.json();
    pw = body?.password || "";
  } catch {
    return NextResponse.json({ error: "body inválido" }, { status: 400 });
  }
  if (!checkPassword(pw)) {
    return NextResponse.json({ error: "senha incorreta" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, makeSession(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}
