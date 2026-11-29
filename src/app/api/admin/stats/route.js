import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Real database statistics — no invented numbers
export async function GET(req) {
  const denied = (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (denied) return denied;
  const [orders, paidOrders, quotations, leads, customers, products, activeProducts, subs] = await Promise.all([
    prisma.order.findMany({ select: { total: true, status: true, createdAt: true, paymentStatus: true } }),
    prisma.order.aggregate({ where: { paymentStatus: "paid" }, _sum: { total: true }, _count: true }),
    prisma.quotation.findMany({ select: { status: true } }),
    prisma.lead.count(),
    prisma.customer.count(),
    prisma.product.count(),
    prisma.product.count({ where: { active: true } }),
    prisma.newsletterSubscriber.count(),
  ]);

  const totalSales = paidOrders._sum.total || 0;
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const sum = (f) => orders.filter(o => o.paymentStatus === "paid" && f(o.createdAt)).reduce((s, o) => s + o.total, 0);

  return NextResponse.json({
    totalSales,
    todaySales: sum(d => d >= todayStart),
    monthSales: sum(d => d >= monthStart),
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => !["delivered", "cancelled"].includes(o.status)).length,
    completedOrders: orders.filter(o => o.status === "delivered").length,
    unpaidOrders: orders.filter(o => o.paymentStatus === "unpaid").length,
    newQuotes: quotations.filter(q => q.status === "new").length,
    totalQuotes: quotations.length,
    leads, customers, products, activeProducts, subscribers: subs,
    conversion: customers > 0 ? Math.round((orders.length / customers) * 100) / 100 : null,
  });
}
