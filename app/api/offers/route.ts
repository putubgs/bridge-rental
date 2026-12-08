import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import { insertOffer, listOffers } from "@/lib/catalog";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    return NextResponse.json(await listOffers());
  } catch (error) {
    console.error("Offer list failed", error);
    return NextResponse.json({ error: "Could not load offers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    if (!body?.offer_name) {
      return NextResponse.json({ error: "Offer name is required" }, { status: 400 });
    }
    return NextResponse.json(await insertOffer(body));
  } catch (error) {
    console.error("Offer insert failed", error);
    return NextResponse.json({ error: "Could not add the offer" }, { status: 500 });
  }
}
