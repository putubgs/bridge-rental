import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import { deleteOffer, getOffer, updateOffer } from "@/lib/catalog";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

type Context = { params: { id: string } };

export async function GET(_request: Request, { params }: Context) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const offer = await getOffer(params.id);
    if (!offer) return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    return NextResponse.json(offer);
  } catch (error) {
    console.error("Offer fetch failed", error);
    return NextResponse.json({ error: "Could not load the offer" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const offer = await updateOffer(params.id, body);
    if (!offer) return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    return NextResponse.json(offer);
  } catch (error) {
    console.error("Offer update failed", error);
    return NextResponse.json({ error: "Could not update the offer" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const removed = await deleteOffer(params.id);
    if (!removed) return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Offer delete failed", error);
    return NextResponse.json({ error: "Could not delete the offer" }, { status: 500 });
  }
}
