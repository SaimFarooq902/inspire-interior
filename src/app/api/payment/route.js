import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Payment endpoint.
 * Real gateway integrations (Stripe, Tap, Telr, network partners) belong here.
 * Until a provider is configured with server-side credentials, this endpoint
 * records the chosen method and returns an honest "configuration required"
 * state for card payments — it NEVER fabricates a successful payment.
 *
 * bank / cod / advance: recorded as pending; confirmed by the business owner
 * in the Admin Order Manager (that's the real workflow for transfer/COD).
 */
export async function POST(req) {
  const { orderNumber } = await req.json();
  const order = await prisma.order.findUnique({ where: { number: orderNumber }, include: { payments: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const payment = order.payments[0];
  if (!payment) return NextResponse.json({ error: "No payment record" }, { status: 404 });

  if (order.paymentMethod === "card") {
    const configured = !!process.env.PAYMENT_PROVIDER_KEY;
    return NextResponse.json({
      status: "unavailable",
      message: configured
        ? "Redirecting to payment provider…"
        : "Online card payments are not yet enabled. Choose bank transfer or cash on delivery, or contact us to pay by link.",
    });
  }

  await prisma.paymentEvent.create({
    data: { paymentId: payment.id, kind: "instructions_issued", detail: `Instructions issued for ${order.paymentMethod}` },
  });
  return NextResponse.json({
    status: "pending",
    message: order.paymentMethod === "bank"
      ? "Bank transfer details have been issued. Your order will be confirmed once the transfer is verified."
      : order.paymentMethod === "advance"
        ? "A 30% advance invoice will be issued for this custom commission."
        : "Your order will be collected as cash on delivery.",
  });
}
