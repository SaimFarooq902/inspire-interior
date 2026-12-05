import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminUser, requireAdmin } from "@/lib/adminAuth";

export async function POST(req) {
  const denied = await requireAdmin(req, ["super", "staff"]);
  if (denied) return denied;
  const admin = await getAdminUser(req);

  const body = await req.json();
  const customerId = Number(body.customerId);
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  const orderId = body.orderId == null ? null : Number(body.orderId);
  if (!Number.isInteger(customerId) || customerId < 1 || !title || !message) {
    return NextResponse.json({ error: "Customer, title and message are required" }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({ where: { id: customerId }, select: { id: true } });
  if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  if (orderId !== null) {
    const order = await prisma.order.findFirst({ where: { id: orderId, customerId }, select: { id: true } });
    if (!order) return NextResponse.json({ error: "Order does not belong to this customer" }, { status: 400 });
  }

  const notification = await prisma.customerNotification.create({
    data: { customerId, orderId, kind: "admin_message", title, message },
    select: { id: true, createdAt: true },
  });
  await prisma.auditLog.create({
    data: { actor: admin.username, action: "customer_notification_sent", detail: `customerId=${customerId}` },
  });
  return NextResponse.json({ ok: true, notification }, { status: 201 });
}
