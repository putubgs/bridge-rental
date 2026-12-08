export const ADMIN_COOKIE = "bridge_admin";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 12;

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function safeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

export function adminSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? "";
}

export async function createAdminSession(adminId: string, secret: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS;
  const payload = bytesToBase64Url(new TextEncoder().encode(`${adminId}.${expiresAt}`));
  const signature = await sign(payload, secret);
  return `${payload}.${signature}`;
}

export async function readAdminSession(token: string, secret: string) {
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = await sign(payload, secret);
  if (!safeEqual(signature, expected)) return null;
  const decoded = new TextDecoder().decode(base64UrlToBytes(payload));
  const splitAt = decoded.lastIndexOf(".");
  if (splitAt <= 0) return null;
  const adminId = decoded.slice(0, splitAt);
  const expiresAt = Number(decoded.slice(splitAt + 1));
  if (!adminId || !Number.isFinite(expiresAt) || expiresAt < Date.now() / 1000) return null;
  return adminId;
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  };
}
