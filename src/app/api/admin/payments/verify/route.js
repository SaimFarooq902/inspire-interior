import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

// Admin verifies a bank-transfer / advance payment. This is the ONLY place an
// order can be marked paid — manual verified confirmation (or a future gateway
// webhook), never a frontend claim.
export async function POST(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { orderId, decision, reference } = await req.json();
  if (!["paid", "failed", "refund"].includes(decision)) {
    return NextResponse.json({ error: "Invalid payment decision" }, { status: 400 });
  }
  const order = await prisma.order.findUnique({ where: { id: Number(orderId) }, include: { payments: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const payment = order.payments[order.payments.length - 1];
  if (!payment) return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
  const paid = decision === "paid";
  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: paid ? "paid" : decision === "refund" ? "refunded" : "failed", reference: reference || payment.reference },
  });
  await prisma.paymentEvent.create({
    data: { paymentId: payment.id, kind: paid ? "verified_by_admin" : "marked_" + decision, detail: reference || "" },
  });
  await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: paid ? "paid" : "unpaid" } });
  if (order.customerId && (paid || decision === "failed")) {
    await prisma.customerNotification.create({
      data: {
        customerId: order.customerId,
        orderId: order.id,
        kind: paid ? "payment_update" : "payment_issue",
        title: paid ? "Payment received" : "Payment update",
        message: paid
          ? `We have verified the payment for order ${order.number}. Thank you.`
          : `There is a payment update for order ${order.number}. Please contact us if you need help.`,
      },
    });
  }
  if (decision === "failed") {
    await prisma.adminNotification.create({
      data: {
        eventKey: `payment-failed-${payment.id}`,
        kind: "payment_failed",
        title: "Payment marked failed",
        detail: `${order.number} · AED ${payment.amount.toFixed(2)}`,
        entityId: order.id,
      },
    });
  }
  await prisma.auditLog.create({
    data: { actor: "admin", action: `payment_${decision}`, detail: `${order.number} paymentId=${payment.id}` },
  });
  return NextResponse.json({ ok: true, paymentStatus: paid ? "paid" : "unpaid" });
}
