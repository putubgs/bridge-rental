import { NextResponse } from "next/server";
import { verifyHyperPayResource } from "@/lib/hyperpay-verify";
import { readPayment, settlePayment } from "@/lib/payment-history";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const checkoutId = url.searchParams.get("checkoutId");
  const resourcePath = url.searchParams.get("resourcePath");

  if (checkoutId && !resourcePath) {
    try {
      const payment = await readPayment(checkoutId);
      return NextResponse.json(payment, {
        status: payment.status === "missing" ? 404 : 200,
      });
    } catch (error) {
      console.error("Payment lookup failed", error);
      return NextResponse.json(
        { error: "Could not read the payment." },
        { status: 500 },
      );
    }
  }

  if (checkoutId && resourcePath) {
    try {
      const payment = await settlePayment(checkoutId, resourcePath);
      const status = payment.status === "missing" ? 404 : 200;
      return NextResponse.json(payment, { status });
    } catch (error) {
      console.error("Payment settlement failed", error);
      return NextResponse.json(
        { error: "Could not confirm the payment." },
        { status: 500 },
      );
    }
  }

  const result = await verifyHyperPayResource(resourcePath ?? "");
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.payment);
}
