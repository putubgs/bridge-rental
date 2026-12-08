import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import {
  deleteBooking,
  getBooking,
  isBookingPaymentStatus,
  updateBookingPaymentStatus,
} from "@/lib/bookings";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const booking = await getBooking(params.id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking fetch failed", error);
    return NextResponse.json({ error: "Could not load the booking" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    if (!isBookingPaymentStatus(body?.paymentStatus)) {
      return NextResponse.json({ error: "Choose a payment status" }, { status: 400 });
    }
    const booking = await updateBookingPaymentStatus(params.id, body.paymentStatus);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking status update failed", error);
    return NextResponse.json({ error: "Could not update the payment status" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const removed = await deleteBooking(params.id);
    if (!removed) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Booking delete failed", error);
    return NextResponse.json({ error: "Could not delete the booking" }, { status: 500 });
  }
}
