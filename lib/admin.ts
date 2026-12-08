import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export const BOOTSTRAP_ADMIN_EMAIL = "admin@bridgerentalcar.com";
const BOOTSTRAP_ADMIN_PASSWORD = "XZFNFLxSWZf_";

export interface AdminAccount {
  adminId: string;
  email: string;
}

export async function ensureBootstrapAdmin() {
  const existing = await query<{ count: number }>(`SELECT count(*)::int AS count FROM "Admin"`);
  if (existing.rows[0]?.count) return;
  await query(
    `INSERT INTO "Admin" (email, password)
     VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    [BOOTSTRAP_ADMIN_EMAIL, hashPassword(BOOTSTRAP_ADMIN_PASSWORD)],
  );
}

export async function authenticateAdmin(email: string, password: string) {
  await ensureBootstrapAdmin();
  const result = await query<{ admin_id: string; email: string; password: string }>(
    `SELECT admin_id, email, password FROM "Admin" WHERE lower(email) = lower($1)`,
    [email.trim()],
  );
  const row = result.rows[0];
  if (!row || !verifyPassword(password, row.password)) return null;
  return { adminId: String(row.admin_id), email: String(row.email) } satisfies AdminAccount;
}

export async function findAdminById(adminId: string) {
  const result = await query<{ admin_id: string; email: string }>(
    `SELECT admin_id, email FROM "Admin" WHERE admin_id = $1`,
    [adminId],
  );
  const row = result.rows[0];
  if (!row) return null;
  return { adminId: String(row.admin_id), email: String(row.email) } satisfies AdminAccount;
}
