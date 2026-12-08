import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/admin-guard";
import { insertCar, listCars } from "@/lib/catalog";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    return NextResponse.json(await listCars());
  } catch (error) {
    console.error("Car list failed", error);
    return NextResponse.json({ error: "Could not load cars" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return unauthorized();
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    if (!body?.car_type) {
      return NextResponse.json({ error: "Car type is required" }, { status: 400 });
    }
    return NextResponse.json(await insertCar(body));
  } catch (error) {
    console.error("Car insert failed", error);
    return NextResponse.json({ error: "Could not add the car" }, { status: 500 });
  }
}
