import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import { insertBooking, listBookings, snapshotsFromBody } from "@/lib/bookings";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const name = new URL(request.url).searchParams.get("name") ?? "";
    return NextResponse.json(await listBookings(name));
  } catch (error) {
    console.error("Booking list failed", error);
    return NextResponse.json({ error: "Could not load bookings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const { reservation, billing } = snapshotsFromBody(body);
    if (!billing.firstName || !billing.email) {
      return NextResponse.json(
        { error: "Customer name and email are required" },
        { status: 400 },
      );
    }
    const bookingId = await insertBooking({
      reservation,
      billing,
      paymentMethod: "pay_later",
      paymentStatus: "pending",
    });
    return NextResponse.json({ bookingId });
  } catch (error) {
    console.error("Pay later booking failed", error);
    return NextResponse.json({ error: "Could not save the booking" }, { status: 500 });
  }
}
