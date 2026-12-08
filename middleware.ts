import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminSessionSecret, readAdminSession } from "@/lib/admin-session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const secret = adminSessionSecret();
  const isAuthenticated = Boolean(token && secret && (await readAdminSession(token, secret)));

  if (
    !isAuthenticated &&
    pathname.startsWith("/admin-dashboard") &&
    pathname !== "/admin-dashboard/login"
  ) {
    return NextResponse.redirect(
      new URL("/admin-dashboard/login", request.url),
    );
  }

  if (isAuthenticated && pathname === "/admin-dashboard/login") {
    return NextResponse.redirect(
      new URL("/admin-dashboard/car-details", request.url),
    );
  }

  if (isAuthenticated && pathname === "/admin-dashboard") {
    return NextResponse.redirect(
      new URL("/admin-dashboard/car-details", request.url),
    );
  }

  return NextResponse.next();
}
export const config = {
  matcher: [
    "/admin-dashboard/:path*",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
