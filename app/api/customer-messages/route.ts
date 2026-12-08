import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import {
  cleanCustomerMessage,
  customerMessageLimited,
  insertCustomerMessage,
  listCustomerMessages,
} from "@/lib/customer-messages";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    return NextResponse.json(await listCustomerMessages());
  } catch (error) {
    console.error("Customer message list failed", error);
    return NextResponse.json({ error: "Could not load messages" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  if (customerMessageLimited(request)) {
    return NextResponse.json(
      { error: "Too many messages. Try again later." },
      { status: 429 },
    );
  }
  try {
    const body = await request.json();
    const cleaned = cleanCustomerMessage(body);
    if ("error" in cleaned) {
      return NextResponse.json({ error: cleaned.error }, { status: 400 });
    }
    const saved = await insertCustomerMessage(cleaned.email, cleaned.message);
    return NextResponse.json({ id: saved.id }, { status: 201 });
  } catch (error) {
    console.error("Customer message save failed", error);
    return NextResponse.json({ error: "Could not save the message" }, { status: 500 });
  }
}
