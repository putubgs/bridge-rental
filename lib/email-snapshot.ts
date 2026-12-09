import type { BookingEmailStatus } from "@/lib/prepare-booking";
import { query } from "@/lib/db";

export async function recordEmailSnapshot(input: {
  recipient: string;
  category: BookingEmailStatus;
  status: "sent" | "failed";
  message: string;
}) {
  try {
    await query(
      `INSERT INTO "AutomatedEmailSnapshot"
         (recipient, category, status, message)
       VALUES ($1, $2, $3, $4)`,
      [
        input.recipient.trim().toLowerCase().slice(0, 255),
        input.category,
        input.status,
        input.message,
      ],
    );
  } catch (error) {
    console.error("Email snapshot was not saved", error);
  }
}
