import { query } from "@/lib/db";

export type CarRecord = {
  car_id: string;
  car_model: string;
  car_type: string;
  availability: boolean;
  doors: number;
  passengers: number;
  luggage: number;
  grab_and_drive: number;
  complete_fee_rate: number;
  packed_to_the_brim: number;
  car_image: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type OfferRecord = {
  id: string;
  offer_name: string;
  price: number;
  type: string;
  availability: boolean;
  description: string | null;
  image_url: string | null;
  created_at: string | null;
  updated_at: string | null;
};

function numberValue(value: unknown) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function textValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function optionalText(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  return typeof value === "string" ? value : null;
}

function stamp(value: unknown) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export function mapCar(row: Record<string, unknown>): CarRecord {
  return {
    car_id: String(row.car_id),
    car_model: textValue(row.car_model),
    car_type: textValue(row.car_type),
    availability: Boolean(row.availability),
    doors: numberValue(row.doors),
    passengers: numberValue(row.passengers),
    luggage: numberValue(row.luggage),
    grab_and_drive: numberValue(row.grab_and_drive),
    complete_fee_rate: numberValue(row.complete_fee_rate),
    packed_to_the_brim: numberValue(row.packed_to_the_brim),
    car_image: optionalText(row.car_image),
    created_at: stamp(row.created_at),
    updated_at: stamp(row.updated_at),
  };
}

export function mapOffer(row: Record<string, unknown>): OfferRecord {
  return {
    id: String(row.id),
    offer_name: textValue(row.offer_name),
    price: numberValue(row.price),
    type: textValue(row.type),
    availability: Boolean(row.availability),
    description: optionalText(row.description),
    image_url: optionalText(row.image_url),
    created_at: stamp(row.created_at),
    updated_at: stamp(row.updated_at),
  };
}

export function carInput(body: Record<string, unknown>) {
  return {
    car_model: textValue(body.car_model),
    car_type: textValue(body.car_type),
    availability: Boolean(body.availability),
    doors: numberValue(body.doors),
    passengers: numberValue(body.passengers),
    luggage: numberValue(body.luggage),
    grab_and_drive: numberValue(body.grab_and_drive),
    complete_fee_rate: numberValue(body.complete_fee_rate),
    packed_to_the_brim: numberValue(body.packed_to_the_brim),
    car_image: optionalText(body.car_image),
  };
}

export function offerInput(body: Record<string, unknown>) {
  const type = textValue(body.type);
  return {
    offer_name: textValue(body.offer_name),
    price: numberValue(body.price),
    type: type === "Extras (Baby Seats)" ? "Extras" : type,
    availability: Boolean(body.availability),
    description: optionalText(body.description),
    image_url: optionalText(body.image_url),
  };
}

export async function listCars() {
  const result = await query(
    `SELECT * FROM "CarModel" ORDER BY created_at ASC NULLS LAST, car_model ASC`,
  );
  return result.rows.map((row) => mapCar(row));
}

export async function getCar(id: string) {
  const result = await query(`SELECT * FROM "CarModel" WHERE car_id = $1`, [id]);
  return result.rows[0] ? mapCar(result.rows[0]) : null;
}

export async function insertCar(body: Record<string, unknown>) {
  const car = carInput(body);
  const result = await query(
    `INSERT INTO "CarModel" (
      car_model, car_type, availability, doors, passengers, luggage,
      grab_and_drive, complete_fee_rate, packed_to_the_brim, car_image, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, now())
    RETURNING *`,
    [
      car.car_model,
      car.car_type,
      car.availability,
      car.doors,
      car.passengers,
      car.luggage,
      car.grab_and_drive,
      car.complete_fee_rate,
      car.packed_to_the_brim,
      car.car_image,
    ],
  );
  return mapCar(result.rows[0]);
}

export async function updateCar(id: string, body: Record<string, unknown>) {
  const car = carInput(body);
  const result = await query(
    `UPDATE "CarModel" SET
      car_model = $2,
      car_type = $3,
      availability = $4,
      doors = $5,
      passengers = $6,
      luggage = $7,
      grab_and_drive = $8,
      complete_fee_rate = $9,
      packed_to_the_brim = $10,
      car_image = $11,
      updated_at = now()
    WHERE car_id = $1
    RETURNING *`,
    [
      id,
      car.car_model,
      car.car_type,
      car.availability,
      car.doors,
      car.passengers,
      car.luggage,
      car.grab_and_drive,
      car.complete_fee_rate,
      car.packed_to_the_brim,
      car.car_image,
    ],
  );
  return result.rows[0] ? mapCar(result.rows[0]) : null;
}

export async function deleteCar(id: string) {
  const result = await query(`DELETE FROM "CarModel" WHERE car_id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function listOffers() {
  const result = await query(
    `SELECT * FROM "AdditionalOffers" ORDER BY created_at ASC NULLS LAST, offer_name ASC`,
  );
  return result.rows.map((row) => mapOffer(row));
}

export async function getOffer(id: string) {
  const result = await query(`SELECT * FROM "AdditionalOffers" WHERE id = $1`, [id]);
  return result.rows[0] ? mapOffer(result.rows[0]) : null;
}

export async function insertOffer(body: Record<string, unknown>) {
  const offer = offerInput(body);
  const result = await query(
    `INSERT INTO "AdditionalOffers" (
      offer_name, price, type, availability, description, image_url, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6, now())
    RETURNING *`,
    [
      offer.offer_name,
      offer.price,
      offer.type,
      offer.availability,
      offer.description,
      offer.image_url,
    ],
  );
  return mapOffer(result.rows[0]);
}

export async function updateOffer(id: string, body: Record<string, unknown>) {
  const offer = offerInput(body);
  const result = await query(
    `UPDATE "AdditionalOffers" SET
      offer_name = $2,
      price = $3,
      type = $4,
      availability = $5,
      description = $6,
      image_url = $7,
      updated_at = now()
    WHERE id = $1
    RETURNING *`,
    [
      id,
      offer.offer_name,
      offer.price,
      offer.type,
      offer.availability,
      offer.description,
      offer.image_url,
    ],
  );
  return result.rows[0] ? mapOffer(result.rows[0]) : null;
}

export async function deleteOffer(id: string) {
  const result = await query(`DELETE FROM "AdditionalOffers" WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}
