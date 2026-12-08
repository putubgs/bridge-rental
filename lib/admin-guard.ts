import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { findAdminById } from "@/lib/admin";
import { ADMIN_COOKIE, adminSessionSecret, readAdminSession } from "@/lib/admin-session";

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function requireAdmin() {
  const secret = adminSessionSecret();
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!secret || !token) return null;
  const adminId = await readAdminSession(token, secret);
  if (!adminId) return null;
  return findAdminById(adminId);
}
