import { NextRequest, NextResponse } from "next/server";

// Protege /admin e as rotas de gestão de chaves (excepto activate/heartbeat/revocations do cliente).
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsAdmin =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/v1/keys");

  if (!needsAdmin) return NextResponse.next();

  const token = req.cookies.get("adm_session")?.value;
  // Verificação leve no edge: só presença + formato. A verificação HMAC completa é feita nos handlers.
  if (!token || token.split(".").length !== 3) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/v1/keys/:path*"],
};
