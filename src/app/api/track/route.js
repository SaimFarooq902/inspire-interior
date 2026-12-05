import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCustomerId } from "@/lib/customerAuth";

const STAGES = ["new", "confirmed", "measurement", "production", "finishing", "quality", "dispatched", "delivered"];

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const number = (searchParams.get("number") || "").trim().toUpperCase();
  const email = (searchParams.get("email") || "").trim().toLowerCase();
  const customerId = await getCustomerId(req);
  if (!number) return NextResponse.json({ error: "Order number required" }, { status: 400 });

  const order = await prisma.order.findUnique({
    where: { number },
    include: { items: true, payments: true, production: { include: { updates: { orderBy: { createdAt: "asc" } } } } },
  });
  // Only the owner (matching email) can view
  const authenticatedOwner = customerId && order?.customerId === customerId;
  const emailOwner = email && order?.email.toLowerCase() === email;
  if (!order || (!authenticatedOwner && !emailOwner)) {
    return NextResponse.json({ error: "Order not found or details do not match" }, { status: 404 });
  }
  const stageIdx = STAGES.indexOf(order.status);
  return NextResponse.json({
    order: {
      number: order.number, status: order.status, total: order.total, paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod, createdAt: order.createdAt,
      stageIndex: stageIdx, stages: STAGES,
      items: order.items.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      production: order.production ? { stage: order.production.stage, deadline: order.production.deadline, updates: order.production.updates.map(u => ({ stage: u.stage, note: u.note, at: u.createdAt })) } : null,
    },
  });
}
