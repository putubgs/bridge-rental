import { query, withTransaction } from "@/lib/db";
import type { BillingSnapshot, ReservationSnapshot } from "@/lib/payment-history";

export type BookingPaymentMethod = "card" | "pay_later";
export type BookingPaymentStatus = "pending" | "succeeded" | "cancelled";

export interface BookingService {
  additionalServiceId: string;
  sourceOfferId: string | null;
  name: string;
  description: string | null;
  pricePerDay: number;
  quantity: number;
  serviceType: string;
  totalPrice: number;
}

export interface BookingSummary {
  bookingId: string;
  customerName: string;
  email: string;
  phone: string;
  carModel: string;
  pricingTier: string | null;
  deliveryLocation: string;
  returnLocation: string;
  deliveryAt: string | null;
  returnAt: string | null;
  totalPrice: number;
  discount: number;
  paymentMethod: BookingPaymentMethod;
  paymentStatus: BookingPaymentStatus;
  createdAt: string | null;
}

export interface BookingDetail extends BookingSummary {
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  idDocument: string | null;
  drivingLicense: string | null;
  services: BookingService[];
}

function money(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function stamp(value: unknown) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function dateOnly(value: unknown) {
  if (!value) return null;
  if (value instanceof Date) {
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${value.getFullYear()}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

export async function insertBooking(input: {
  reservation: ReservationSnapshot;
  billing: BillingSnapshot;
  paymentMethod: BookingPaymentMethod;
  paymentStatus: BookingPaymentStatus;
}) {
  const reservation = input.reservation;
  const billing = input.billing;
  const inserted = await query<{ booking_id: string }>(
    `INSERT INTO "BookingHistory" (
      customer_firstname, customer_lastname, customer_email, customer_dob,
      customer_phone_number, customer_passport_id_file, customer_driving_license_file,
      delivery_location, return_location, delivery_datetime, return_datetime,
      selected_pricing_tier, selected_car_model, total_price, discount,
      payment_method, payment_status
    ) VALUES (
      $1,$2,$3,$4::date,$5,$6,$7,$8,$9,$10::timestamptz,$11::timestamptz,$12,$13,$14,$15,$16,$17
    ) RETURNING booking_id`,
    [
      billing.firstName,
      billing.lastName,
      billing.email,
      billing.dateOfBirth || null,
      billing.phone,
      billing.idDocument || null,
      billing.drivingLicense || null,
      reservation.deliveryLocation,
      reservation.returnLocation,
      reservation.deliveryAt || null,
      reservation.returnAt || null,
      reservation.pricingTier,
      reservation.carModel,
      reservation.subtotal,
      reservation.discount,
      input.paymentMethod,
      input.paymentStatus,
    ],
  );
  const bookingId = inserted.rows[0].booking_id;

  for (const service of reservation.services) {
    const offerId = typeof service.id === "string" ? service.id : "";
    await query(
      `INSERT INTO "BookingAdditionalServices" (
        booking_id, source_offer_id, service_name, description, price_per_day,
        quantity, service_type, total_price
      ) VALUES ($1, $2::uuid, $3, $4, $5, $6, $7, $8)`,
      [
        bookingId,
        /^[0-9a-f-]{36}$/i.test(offerId) ? offerId : null,
        service.name.slice(0, 255),
        service.description ?? null,
        service.pricePerDay,
        service.quantity,
        service.serviceType.slice(0, 255),
        service.totalPrice,
      ],
    );
  }

  return bookingId;
}

export async function listBookings(name = "") {
  const term = name.trim().slice(0, 100);
  const values: string[] = [];
  let where = "";
  if (term) {
    values.push(`%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`);
    where = `WHERE (
      customer_firstname ILIKE $1 ESCAPE '\\'
      OR customer_lastname ILIKE $1 ESCAPE '\\'
      OR (customer_firstname || ' ' || customer_lastname) ILIKE $1 ESCAPE '\\'
    )`;
  }
  const result = await query(
    `SELECT booking_id, customer_firstname, customer_lastname, customer_email,
            customer_phone_number, selected_car_model, selected_pricing_tier,
            delivery_location, return_location, delivery_datetime, return_datetime,
            total_price, discount, payment_method, payment_status, created_at
     FROM "BookingHistory"
     ${where}
     ORDER BY created_at DESC`,
    values,
  );
  return result.rows.map((row) => ({
    bookingId: String(row.booking_id),
    customerName: `${row.customer_firstname} ${row.customer_lastname}`.trim(),
    email: String(row.customer_email ?? ""),
    phone: String(row.customer_phone_number ?? ""),
    carModel: String(row.selected_car_model ?? ""),
    pricingTier: row.selected_pricing_tier ? String(row.selected_pricing_tier) : null,
    deliveryLocation: String(row.delivery_location ?? ""),
    returnLocation: String(row.return_location ?? ""),
    deliveryAt: stamp(row.delivery_datetime),
    returnAt: stamp(row.return_datetime),
    totalPrice: money(row.total_price),
    discount: money(row.discount),
    paymentMethod: row.payment_method as BookingPaymentMethod,
    paymentStatus: row.payment_status as BookingPaymentStatus,
    createdAt: stamp(row.created_at),
  })) satisfies BookingSummary[];
}

const paymentStatuses: BookingPaymentStatus[] = ["pending", "succeeded", "cancelled"];

export function isBookingPaymentStatus(value: unknown): value is BookingPaymentStatus {
  return typeof value === "string" && paymentStatuses.includes(value as BookingPaymentStatus);
}

export async function updateBookingPaymentStatus(id: string, status: BookingPaymentStatus) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const updated = await query(
    `UPDATE "BookingHistory"
     SET payment_status = $2
     WHERE booking_id = $1
     RETURNING booking_id`,
    [id, status],
  );
  if (!updated.rows[0]) return null;
  return getBooking(id);
}

export async function deleteBooking(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return false;
  return withTransaction(async (sql) => {
    const existing = await sql(
      `SELECT booking_id FROM "BookingHistory" WHERE booking_id = $1`,
      [id],
    );
    if (!existing.rows[0]) return false;
    await sql(`DELETE FROM "BookingAdditionalServices" WHERE booking_id = $1`, [id]);
    await sql(`DELETE FROM "PaymentHistory" WHERE booking_id = $1`, [id]);
    const removed = await sql(`DELETE FROM "BookingHistory" WHERE booking_id = $1`, [id]);
    return (removed.rowCount ?? 0) > 0;
  });
}

export async function getBooking(id: string) {
  const result = await query(
    `SELECT * FROM "BookingHistory" WHERE booking_id = $1`,
    [id],
  );
  const row = result.rows[0];
  if (!row) return null;
  const services = await query(
    `SELECT * FROM "BookingAdditionalServices" WHERE booking_id = $1 ORDER BY service_type, service_name`,
    [id],
  );
  const summary: BookingSummary = {
    bookingId: String(row.booking_id),
    customerName: `${row.customer_firstname} ${row.customer_lastname}`.trim(),
    email: String(row.customer_email ?? ""),
    phone: String(row.customer_phone_number ?? ""),
    carModel: String(row.selected_car_model ?? ""),
    pricingTier: row.selected_pricing_tier ? String(row.selected_pricing_tier) : null,
    deliveryLocation: String(row.delivery_location ?? ""),
    returnLocation: String(row.return_location ?? ""),
    deliveryAt: stamp(row.delivery_datetime),
    returnAt: stamp(row.return_datetime),
    totalPrice: money(row.total_price),
    discount: money(row.discount),
    paymentMethod: row.payment_method as BookingPaymentMethod,
    paymentStatus: row.payment_status as BookingPaymentStatus,
    createdAt: stamp(row.created_at),
  };
  return {
    ...summary,
    firstName: String(row.customer_firstname ?? ""),
    lastName: String(row.customer_lastname ?? ""),
    dateOfBirth: dateOnly(row.customer_dob),
    idDocument: row.customer_passport_id_file ? String(row.customer_passport_id_file) : null,
    drivingLicense: row.customer_driving_license_file
      ? String(row.customer_driving_license_file)
      : null,
    services: services.rows.map((service) => ({
      additionalServiceId: String(service.additional_service_id),
      sourceOfferId: service.source_offer_id ? String(service.source_offer_id) : null,
      name: String(service.service_name ?? ""),
      description: service.description ? String(service.description) : null,
      pricePerDay: money(service.price_per_day),
      quantity: Number(service.quantity ?? 1),
      serviceType: String(service.service_type ?? ""),
      totalPrice: money(service.total_price),
    })),
  } satisfies BookingDetail;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function snapshotsFromBody(body: {
  reservationData?: unknown;
  billingData?: unknown;
}) {
  const reservation =
    body.reservationData && typeof body.reservationData === "object"
      ? (body.reservationData as ReservationSnapshot)
      : null;
  const billing =
    body.billingData && typeof body.billingData === "object"
      ? (body.billingData as BillingSnapshot)
      : null;
  return {
    reservation: {
      carModel: text(reservation?.carModel, 100),
      deliveryLocation: text(reservation?.deliveryLocation, 255),
      returnLocation: text(reservation?.returnLocation, 255),
      deliveryAt: typeof reservation?.deliveryAt === "string" ? reservation.deliveryAt : null,
      returnAt: typeof reservation?.returnAt === "string" ? reservation.returnAt : null,
      pricingTier: text(reservation?.pricingTier, 255) || null,
      subtotal: money(reservation?.subtotal),
      discount: money(reservation?.discount),
      services: Array.isArray(reservation?.services) ? reservation.services : [],
    },
    billing: {
      firstName: text(billing?.firstName, 255),
      lastName: text(billing?.lastName, 255),
      email: text(billing?.email, 100),
      phone: text(billing?.phone, 15),
      dateOfBirth: typeof billing?.dateOfBirth === "string" ? billing.dateOfBirth : null,
      idDocument: typeof billing?.idDocument === "string" ? billing.idDocument : "",
      drivingLicense: typeof billing?.drivingLicense === "string" ? billing.drivingLicense : "",
    },
  };
}
