import { query } from "@/lib/db";
import { insertBooking } from "@/lib/bookings";
import { verifyHyperPayResource } from "@/lib/hyperpay-verify";

export type PaymentStatus = "pending" | "processing" | "completed" | "failed";

export interface ServiceSnapshot {
  id?: string | null;
  name: string;
  description?: string | null;
  pricePerDay: number;
  quantity: number;
  serviceType: string;
  totalPrice: number;
}

export interface ReservationSnapshot {
  carModel: string;
  deliveryLocation: string;
  returnLocation: string;
  deliveryAt: string | null;
  returnAt: string | null;
  pricingTier: string | null;
  subtotal: number;
  discount: number;
  services: ServiceSnapshot[];
}

export interface BillingSnapshot {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  idDocument: string;
  drivingLicense: string;
}

type PaymentRow = {
  id: string;
  merchant_transaction_id: string;
  checkout_id: string | null;
  reservation_data: ReservationSnapshot;
  billing_data: BillingSnapshot;
  amount: string;
  status: PaymentStatus;
  booking_id: string | null;
  resource_path: string | null;
};

export interface PaymentLookup {
  status: PaymentStatus | "missing";
  bookingId: string | null;
  outcome: "success" | "pending" | "failed" | null;
  code: string;
  description: string;
  amount: string | null;
  currency: string | null;
  merchantTransactionId: string | null;
  paymentId: string | null;
  card: {
    last4Digits: string | null;
    expiryMonth: string | null;
    expiryYear: string | null;
  } | null;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function money(value: unknown) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

function asSnapshot(value: unknown): ReservationSnapshot {
  const row = value && typeof value === "object" ? (value as ReservationSnapshot) : null;
  return {
    carModel: text(row?.carModel, 100),
    deliveryLocation: text(row?.deliveryLocation, 255),
    returnLocation: text(row?.returnLocation, 255),
    deliveryAt: typeof row?.deliveryAt === "string" ? row.deliveryAt : null,
    returnAt: typeof row?.returnAt === "string" ? row.returnAt : null,
    pricingTier: text(row?.pricingTier, 255) || null,
    subtotal: money(row?.subtotal),
    discount: money(row?.discount),
    services: Array.isArray(row?.services) ? row.services : [],
  };
}

function asBilling(value: unknown): BillingSnapshot {
  const row = value && typeof value === "object" ? (value as BillingSnapshot) : null;
  return {
    firstName: text(row?.firstName, 255),
    lastName: text(row?.lastName, 255),
    email: text(row?.email, 100),
    phone: text(row?.phone, 15),
    dateOfBirth: typeof row?.dateOfBirth === "string" ? row.dateOfBirth : null,
    idDocument: typeof row?.idDocument === "string" ? row.idDocument : "",
    drivingLicense: typeof row?.drivingLicense === "string" ? row.drivingLicense : "",
  };
}

function amountMatches(charged: string | null, expected: string) {
  const paid = Number(charged);
  const due = Number(expected);
  if (!Number.isFinite(paid) || !Number.isFinite(due)) return false;
  return Math.abs(paid - due) < 0.02 || Math.abs(paid - Math.round(due)) < 0.02;
}

function lookupFromRow(
  row: PaymentRow,
  extra: Partial<PaymentLookup> = {},
): PaymentLookup {
  return {
    status: row.status,
    bookingId: row.booking_id,
    outcome:
      row.status === "completed"
        ? "success"
        : row.status === "failed"
          ? "failed"
          : null,
    code: "",
    description: "",
    amount: row.amount,
    currency: "JOD",
    merchantTransactionId: row.merchant_transaction_id,
    paymentId: null,
    card: null,
    ...extra,
  };
}

export async function recordPayment(input: {
  merchantTransactionId: string;
  checkoutId: string | null;
  reservationData: unknown;
  billingData: unknown;
  amount: string;
  status: PaymentStatus;
}) {
  const result = await query<PaymentRow>(
    `INSERT INTO "PaymentHistory" (
      merchant_transaction_id, checkout_id, reservation_data, billing_data, amount, status
    ) VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $6)
    RETURNING id, merchant_transaction_id, checkout_id, amount, status, booking_id, resource_path,
      reservation_data, billing_data`,
    [
      input.merchantTransactionId,
      input.checkoutId,
      JSON.stringify(input.reservationData ?? {}),
      JSON.stringify(input.billingData ?? {}),
      input.amount,
      input.status,
    ],
  );
  return result.rows[0];
}

async function setStatus(
  id: string,
  status: PaymentStatus,
  bookingId: string | null = null,
) {
  await query(
    `UPDATE "PaymentHistory"
     SET status = $2, booking_id = COALESCE($3, booking_id)
     WHERE id = $1`,
    [id, status, bookingId],
  );
}

async function createBooking(row: PaymentRow) {
  return insertBooking({
    reservation: asSnapshot(row.reservation_data),
    billing: asBilling(row.billing_data),
    paymentMethod: "card",
    paymentStatus: "succeeded",
  });
}

export async function readPayment(checkoutId: string) {
  const found = await query<PaymentRow>(
    `SELECT id, merchant_transaction_id, checkout_id, reservation_data, billing_data,
            amount::text, status, booking_id, resource_path
     FROM "PaymentHistory" WHERE checkout_id = $1`,
    [checkoutId],
  );
  if (!found.rows[0]) {
    return {
      status: "missing" as const,
      bookingId: null,
      outcome: null,
      code: "",
      description: "This checkout has no payment record.",
      amount: null,
      currency: null,
      merchantTransactionId: null,
      paymentId: null,
      card: null,
    } satisfies PaymentLookup;
  }
  return lookupFromRow(found.rows[0]);
}

export async function settlePayment(checkoutId: string, resourcePath: string) {
  const found = await query<PaymentRow>(
    `SELECT id, merchant_transaction_id, checkout_id, reservation_data, billing_data,
            amount::text, status, booking_id, resource_path
     FROM "PaymentHistory" WHERE checkout_id = $1`,
    [checkoutId],
  );
  const row = found.rows[0];
  if (!row) {
    return {
      status: "missing" as const,
      bookingId: null,
      outcome: "failed" as const,
      code: "",
      description: "This checkout has no payment record.",
      amount: null,
      currency: null,
      merchantTransactionId: null,
      paymentId: null,
      card: null,
    } satisfies PaymentLookup;
  }

  if (row.status !== "pending") {
    return lookupFromRow(row);
  }

  if (!resourcePath.includes(`/${checkoutId}/`)) {
    await setStatus(row.id, "failed");
    return lookupFromRow(
      { ...row, status: "failed" },
      { description: "The payment return did not match this checkout." },
    );
  }

  const claimed = await query<PaymentRow>(
    `UPDATE "PaymentHistory"
     SET status = 'processing', resource_path = $2
     WHERE id = $1 AND status = 'pending'
     RETURNING id, status, booking_id, merchant_transaction_id, amount::text`,
    [row.id, resourcePath],
  );
  if (!claimed.rows[0]) {
    const current = await query<PaymentRow>(
      `SELECT id, merchant_transaction_id, checkout_id, reservation_data, billing_data,
              amount::text, status, booking_id, resource_path
       FROM "PaymentHistory" WHERE id = $1`,
      [row.id],
    );
    return lookupFromRow(current.rows[0] ?? row);
  }

  const verified = await verifyHyperPayResource(resourcePath);
  if (!verified.ok || verified.payment.outcome === "pending") {
    await setStatus(row.id, "pending");
    return lookupFromRow(
      { ...row, status: "pending" },
      {
        outcome: "pending",
        code: verified.ok ? verified.payment.code : "",
        description: verified.ok
          ? verified.payment.description
          : verified.error,
        card: verified.ok ? verified.payment.card : null,
        paymentId: verified.ok ? verified.payment.paymentId : null,
      },
    );
  }

  const payment = verified.payment;
  const paid =
    payment.outcome === "success" &&
    amountMatches(payment.amount, row.amount) &&
    (!payment.currency || payment.currency === "JOD") &&
    (!payment.merchantTransactionId ||
      payment.merchantTransactionId === row.merchant_transaction_id);

  if (!paid) {
    await setStatus(row.id, "failed");
    return lookupFromRow(
      { ...row, status: "failed" },
      {
        outcome: "failed",
        code: payment.code,
        description: payment.description,
        card: payment.card,
        paymentId: payment.paymentId,
      },
    );
  }

  try {
    const bookingId = await createBooking(row);
    await setStatus(row.id, "completed", bookingId);
    return lookupFromRow(
      { ...row, status: "completed", booking_id: bookingId },
      {
        outcome: "success",
        code: payment.code,
        description: payment.description,
        card: payment.card,
        paymentId: payment.paymentId,
      },
    );
  } catch (error) {
    console.error("Booking insert failed", error);
    await setStatus(row.id, "failed");
    return lookupFromRow(
      { ...row, status: "failed" },
      {
        outcome: "failed",
        code: payment.code,
        description: "The payment was received, but the booking could not be saved.",
        card: payment.card,
        paymentId: payment.paymentId,
      },
    );
  }
}
