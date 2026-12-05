import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCustomerId } from "@/lib/customerAuth";

export async function GET(req) {
  const customerId = await getCustomerId(req);
  if (!customerId) return NextResponse.json({ notifications: [], authenticated: false });

  const [notifications, unreadCount] = await Promise.all([
    prisma.customerNotification.findMany({
      where: { customerId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, kind: true, title: true, message: true, orderId: true, readAt: true, createdAt: true },
    }),
    prisma.customerNotification.count({ where: { customerId, readAt: null } }),
  ]);
  return NextResponse.json({
    notifications,
    unreadCount,
    authenticated: true,
  });
}

export async function PATCH(req) {
  const customerId = await getCustomerId(req);
  if (!customerId) return NextResponse.json({ error: "Sign in to manage notifications" }, { status: 401 });

  const body = await req.json();
  if (body.action === "read_all") {
    await prisma.customerNotification.updateMany({
      where: { customerId, readAt: null },
      data: { readAt: new Date() },
    });
  } else if (Number.isInteger(Number(body.id)) && Number(body.id) > 0) {
    const updated = await prisma.customerNotification.updateMany({
      where: { id: Number(body.id), customerId, readAt: null },
      data: { readAt: new Date() },
    });
    if (!updated.count) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
  } else {
    return NextResponse.json({ error: "A valid notification action is required" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
