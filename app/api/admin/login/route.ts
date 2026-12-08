import { NextResponse } from "next/server";
import { authenticateAdmin } from "@/lib/admin";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminSessionSecret,
  createAdminSession,
} from "@/lib/admin-session";
import { databaseConfigured } from "@/lib/db";
import { clearLoginFailures, clientAddress, loginLimited, noteFailedLogin } from "@/lib/login-rate-limit";

export const dynamic = "force-dynamic";

function waitLabel(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  if (minutes <= 1) return "1 minute";
  return `${minutes} minutes`;
}

export async function POST(request: Request) {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  const secret = adminSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: "Admin session is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const address = clientAddress(request);
    const limit = loginLimited(address, email);
    if (limit.retryAfterSeconds > 0) {
      return NextResponse.json(
        { error: `Too many sign-in attempts. Try again in ${waitLabel(limit.retryAfterSeconds)}.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }
    const admin = await authenticateAdmin(email, password);
    if (!admin) {
      const retryAfterSeconds = noteFailedLogin(address, email);
      if (retryAfterSeconds > 0) {
        return NextResponse.json(
          { error: `Too many sign-in attempts. Try again in ${waitLabel(retryAfterSeconds)}.` },
          { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
        );
      }
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    clearLoginFailures(limit.emailKey);
    const response = NextResponse.json({ email: admin.email });
    response.cookies.set(ADMIN_COOKIE, await createAdminSession(admin.adminId, secret), adminCookieOptions());
    response.cookies.set("isAuthenticated", "", { path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("Admin login failed", error);
    return NextResponse.json({ error: "Could not sign in" }, { status: 500 });
  }
}
