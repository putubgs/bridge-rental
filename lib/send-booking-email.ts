import fs from "fs";
import path from "path";
import sgMail from "@sendgrid/mail";
import { render } from "@react-email/components";
import BookingEmail from "@/emails/BookingEmail";
import PaymentFailedEmail, {
  paymentFailedText,
} from "@/emails/PaymentFailedEmail";
import { bookingIntro, bookingSubject } from "@/lib/booking-copy";
import { recordEmailSnapshot } from "@/lib/email-snapshot";
import { formatMoney, type PreparedBooking } from "@/lib/prepare-booking";

const COPY_TO = "putubaguswidia@gmail.com";

export async function sendBookingEmail(
  booking: PreparedBooking,
  invoicePdf: string | null,
) {
  const paymentFailed = booking.status === "failed";
  const includeInvoice = Boolean(invoicePdf) && !paymentFailed;
  const text = paymentFailed
    ? paymentFailedText(booking.firstName)
    : plainText(booking, includeInvoice);
  const recipients = Array.from(
    new Set(
      [booking.customerEmail, COPY_TO].map((email) => email.trim().toLowerCase()),
    ),
  );

  const apiKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL;
  if (!apiKey || !fromEmail) {
    await Promise.all(
      recipients.map((recipient) =>
        recordEmailSnapshot({
          recipient,
          category: booking.status,
          status: "failed",
          message: "Email is not configured",
        }),
      ),
    );
    throw new Error("Email is not configured");
  }

  sgMail.setApiKey(apiKey);

  let html: string;
  try {
    html = await render(
      paymentFailed
        ? PaymentFailedEmail({ firstName: booking.firstName })
        : BookingEmail({ booking, includeInvoice }),
    );
  } catch (error) {
    await Promise.all(
      recipients.map((recipient) =>
        recordEmailSnapshot({
          recipient,
          category: booking.status,
          status: "failed",
          message: failureMessage(error),
        }),
      ),
    );
    throw error;
  }
  const logo = fs.readFileSync(
    path.join(process.cwd(), "public/assets/img/brand-logo-email.png"),
  );

  const inlineLogo = {
    content: logo.toString("base64"),
    filename: "bridge-logo.png",
    type: "image/png",
    disposition: "inline" as const,
    content_id: "bridge-email-logo",
  };
  const sent: string[] = [];
  const failed: string[] = [];

  for (const to of recipients) {
    try {
      const [response] = await sgMail.send({
        to,
        from: {
          name: process.env.SENDGRID_FROM_NAME || "Bridge Rent-A-Car",
          email: fromEmail,
        },
        replyTo: {
          name: "Bridge Rent-A-Car",
          email: "info@bridgerentalcar.com",
        },
        subject: bookingSubject(booking.status, booking.reference),
        html,
        text,
        categories: ["bridge-booking", booking.status],
        headers: {
          "X-Entity-Ref-ID": booking.reference,
        },
        trackingSettings: {
          clickTracking: { enable: false },
          openTracking: { enable: true },
        },
        attachments: [
          ...(includeInvoice && invoicePdf
            ? [
                {
                  content: invoicePdf,
                  filename: `Invoice-${booking.invoiceNumber}.pdf`,
                  type: "application/pdf",
                  disposition: "attachment" as const,
                },
              ]
            : []),
          inlineLogo,
        ],
      });
      sent.push(to);
      await recordEmailSnapshot({
        recipient: to,
        category: booking.status,
        status: "sent",
        message: apiReturnMessage(response),
      });
    } catch (error) {
      const details = sendGridError(error);
      console.error(`Booking email failed for ${to}`, details.join("; ") || error);
      failed.push(to);
      await recordEmailSnapshot({
        recipient: to,
        category: booking.status,
        status: "failed",
        message: details.join("; ") || failureMessage(error),
      });
    }
  }

  return { sent, failed };
}

function apiReturnMessage(response: { statusCode?: number; body?: unknown } | undefined) {
  const body = response?.body;
  if (typeof body === "string" && body.trim()) return body.trim();
  if (body && typeof body === "object") {
    const record = body as { message?: unknown };
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message.trim();
    }
  }
  if (response?.statusCode) return String(response.statusCode);
  return "Accepted";
}

function failureMessage(error: unknown) {
  const details = sendGridError(error);
  if (details.length) return details.join("; ");
  if (error instanceof Error && error.message) return error.message;
  return "The booking email could not be sent.";
}

function sendGridError(error: unknown) {
  if (!error || typeof error !== "object" || !("response" in error)) return [];
  const body = (error as { response?: { body?: { errors?: { message?: string; field?: string }[] } } })
    .response?.body;
  return (body?.errors ?? []).map((item) =>
    [item.field, item.message].filter(Boolean).join(": "),
  );
}

function plainText(booking: PreparedBooking, includeInvoice: boolean) {
  const lines = booking.lines
    .map((line) => `${line.label}: ${formatMoney(line.amount)}`)
    .join("\n");
  const discount =
    booking.discount > 0
      ? `Pay now discount (5%): - ${formatMoney(booking.discount)}\n`
      : "";

  return `${bookingIntro(booking.status, booking.firstName)}

Reference: ${booking.reference}
Vehicle: ${booking.vehicleModel}
Delivery: ${booking.deliveryWhen} · ${booking.deliveryLocation}
Pick-up: ${booking.pickupWhen} · ${booking.pickupLocation}

${lines}
Subtotal: ${formatMoney(booking.subtotal)}
${discount}Amount due: ${formatMoney(booking.amountDue)}
${includeInvoice ? "\nThe invoice is attached.\n" : ""}

Bridge Rent-A-Car
info@bridgerentalcar.com
`;
}
