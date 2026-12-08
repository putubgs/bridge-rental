import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import { deleteCar, getCar, updateCar } from "@/lib/catalog";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

type Context = { params: { id: string } };

export async function GET(_request: Request, { params }: Context) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const car = await getCar(params.id);
    if (!car) return NextResponse.json({ error: "Car not found" }, { status: 404 });
    return NextResponse.json(car);
  } catch (error) {
    console.error("Car fetch failed", error);
    return NextResponse.json({ error: "Could not load the car" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const car = await updateCar(params.id, body);
    if (!car) return NextResponse.json({ error: "Car not found" }, { status: 404 });
    return NextResponse.json(car);
  } catch (error) {
    console.error("Car update failed", error);
    return NextResponse.json({ error: "Could not update the car" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const removed = await deleteCar(params.id);
    if (!removed) return NextResponse.json({ error: "Car not found" }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Car delete failed", error);
    return NextResponse.json({ error: "Could not delete the car" }, { status: 500 });
  }
}
