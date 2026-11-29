import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Admin verifies a bank-transfer / advance payment. This is the ONLY place an
// order can be marked paid — manual verified confirmation (or a future gateway
// webhook), never a frontend claim.
export async function POST(req) {
  const denied = (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (denied) return denied;
  const { orderId, decision, reference } = await req.json();
  const order = await prisma.order.findUnique({ where: { id: Number(orderId) }, include: { payments: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const payment = order.payments[order.payments.length - 1];
  const paid = decision === "paid";
  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: paid ? "paid" : decision === "refund" ? "refunded" : "failed", reference: reference || payment.reference },
  });
  await prisma.paymentEvent.create({
    data: { paymentId: payment.id, kind: paid ? "verified_by_admin" : "marked_" + decision, detail: reference || "" },
  });
  await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: paid ? "paid" : "unpaid" } });
  return NextResponse.json({ ok: true, paymentStatus: paid ? "paid" : "unpaid" });
}
