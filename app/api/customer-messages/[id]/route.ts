import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import {
  cleanCustomerMessage,
  deleteCustomerMessage,
  getCustomerMessage,
  updateCustomerMessage,
} from "@/lib/customer-messages";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function invalidId() {
  return NextResponse.json({ error: "Message not found" }, { status: 404 });
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) return unauthorized();
  if (!UUID_PATTERN.test(params.id)) return invalidId();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const message = await getCustomerMessage(params.id);
    if (!message) return invalidId();
    return NextResponse.json(message);
  } catch (error) {
    console.error("Customer message read failed", error);
    return NextResponse.json({ error: "Could not load the message" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) return unauthorized();
  if (!UUID_PATTERN.test(params.id)) return invalidId();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const cleaned = cleanCustomerMessage(await request.json());
    if ("error" in cleaned) {
      return NextResponse.json({ error: cleaned.error }, { status: 400 });
    }
    const message = await updateCustomerMessage(
      params.id,
      cleaned.email,
      cleaned.message,
    );
    if (!message) return invalidId();
    return NextResponse.json(message);
  } catch (error) {
    console.error("Customer message update failed", error);
    return NextResponse.json({ error: "Could not update the message" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) return unauthorized();
  if (!UUID_PATTERN.test(params.id)) return invalidId();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const deleted = await deleteCustomerMessage(params.id);
    if (!deleted) return invalidId();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Customer message delete failed", error);
    return NextResponse.json({ error: "Could not delete the message" }, { status: 500 });
  }
}
