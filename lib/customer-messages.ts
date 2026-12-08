import { query } from "@/lib/db";
import { clientAddress } from "@/lib/login-rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_LIMIT = 4000;
const WINDOW_MS = 60 * 60 * 1000;
const POST_LIMIT = 8;

type Bucket = { count: number; resetAt: number };
const postBuckets = new Map<string, Bucket>();

export type CustomerMessage = {
  id: string;
  email: string;
  message: string;
  createdAt: string;
  updatedAt: string;
};

type MessageRow = {
  message_id: string;
  email: string;
  message: string;
  created_at: Date | string;
  updated_at: Date | string;
};

export function cleanCustomerMessage(input: {
  email?: unknown;
  message?: unknown;
}) {
  const email = String(input.email ?? "").trim().toLowerCase();
  const message = String(input.message ?? "").trim();
  if (!email || email.length > 255 || !EMAIL_PATTERN.test(email)) {
    return { error: "A valid email address is required" as const };
  }
  if (!message || message.length > MESSAGE_LIMIT) {
    return { error: "A message is required" as const };
  }
  return { email, message };
}

export function customerMessageLimited(request: Request) {
  const now = Date.now();
  const key = clientAddress(request);
  const current = postBuckets.get(key);
  if (!current || current.resetAt <= now) {
    postBuckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > POST_LIMIT;
}

function toMessage(row: MessageRow): CustomerMessage {
  return {
    id: row.message_id,
    email: row.email,
    message: row.message,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function insertCustomerMessage(email: string, message: string) {
  const result = await query<MessageRow>(
    `INSERT INTO "CustomerMessage" (email, message)
     VALUES ($1, $2)
     RETURNING message_id, email, message, created_at, updated_at`,
    [email, message],
  );
  return toMessage(result.rows[0]);
}

export async function listCustomerMessages() {
  const result = await query<MessageRow>(
    `SELECT message_id, email, message, created_at, updated_at
     FROM "CustomerMessage"
     ORDER BY created_at DESC`,
  );
  return result.rows.map(toMessage);
}

export async function getCustomerMessage(id: string) {
  const result = await query<MessageRow>(
    `SELECT message_id, email, message, created_at, updated_at
     FROM "CustomerMessage"
     WHERE message_id = $1`,
    [id],
  );
  return result.rows[0] ? toMessage(result.rows[0]) : null;
}

export async function updateCustomerMessage(
  id: string,
  email: string,
  message: string,
) {
  const result = await query<MessageRow>(
    `UPDATE "CustomerMessage"
     SET email = $2, message = $3, updated_at = now()
     WHERE message_id = $1
     RETURNING message_id, email, message, created_at, updated_at`,
    [id, email, message],
  );
  return result.rows[0] ? toMessage(result.rows[0]) : null;
}

export async function deleteCustomerMessage(id: string) {
  const result = await query(
    `DELETE FROM "CustomerMessage" WHERE message_id = $1`,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
}
