import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSessionFromCookieValue, ADMIN_COOKIE_NAME } from "@/lib/session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedApi =
    pathname.startsWith("/api/admin") && !pathname.startsWith("/api/admin/login");
  const isProtectedPage = pathname.startsWith("/admin/dashboard");

  if (!isProtectedApi && !isProtectedPage) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const authed = verifyAdminSessionFromCookieValue(cookie);

  if (!authed) {
    if (isProtectedApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/dashboard/:path*", "/api/admin/:path*"],
};
