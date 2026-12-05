import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";

export async function GET(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const now = new Date();
  const abandonedBefore = new Date(now.getTime() - 60 * 60 * 1000);
  const activeSince = new Date(now.getTime() - 5 * 60 * 1000);
  const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const [cartRows, products, failedPayments, activity, notifications, orders, events, analyticsEvents, visitors, activeVisitors, maintenanceSetting] = await Promise.all([
    prisma.cartItem.findMany({
      where: { updatedAt: { lt: abandonedBefore } },
      include: { product: { select: { name: true, price: true } } },
    }),
    prisma.product.findMany({
      where: { trackInventory: true },
      select: { id: true, name: true, sku: true, stockQuantity: true, lowStockThreshold: true },
    }),
    prisma.payment.findMany({
      where: { status: "failed" },
      include: { order: { select: { number: true, name: true, total: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.adminNotification.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.order.findMany({
      where: { createdAt: { gte: since }, paymentStatus: "paid" },
      select: { total: true, createdAt: true },
    }),
    prisma.siteEvent.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, kind: true, path: true, source: true, device: true, createdAt: true },
    }),
    prisma.siteEvent.findMany({
      where: { createdAt: { gte: since }, kind: { in: ["page_view", "product_view", "search", "cart_add", "checkout_start", "booking_submission"] } },
      orderBy: { createdAt: "asc" },
      take: 10000,
      select: { sessionId: true, kind: true, path: true, source: true, device: true, createdAt: true },
    }),
    prisma.siteEvent.findMany({
      where: { createdAt: { gte: since } },
      distinct: ["sessionId"],
      select: { sessionId: true },
    }),
    prisma.siteEvent.findMany({
      where: { createdAt: { gte: activeSince } },
      distinct: ["sessionId"],
      select: { sessionId: true },
    }),
    prisma.siteContent.findUnique({ where: { key: "maintenanceMode" }, select: { value: true } }),
  ]);

  const carts = new Map();
  for (const item of cartRows) {
    const cart = carts.get(item.sessionId) || { items: 0, value: 0, products: new Set(), lastActivity: item.updatedAt };
    cart.items += item.qty;
    cart.value += item.product.price * item.qty;
    cart.products.add(item.product.name);
    if (item.updatedAt > cart.lastActivity) cart.lastActivity = item.updatedAt;
    carts.set(item.sessionId, cart);
  }

  const revenueByDay = new Map();
  const revenueSummary = { today: 0, week: 0, month: 0 };
  const dayStart = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const weekStart = new Date(dayStart);
  weekStart.setUTCDate(dayStart.getUTCDate() - 6);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  for (const order of orders) {
    const day = order.createdAt.toISOString().slice(0, 10);
    revenueByDay.set(day, (revenueByDay.get(day) || 0) + order.total);
    if (order.createdAt >= dayStart) revenueSummary.today += order.total;
    if (order.createdAt >= weekStart) revenueSummary.week += order.total;
    if (order.createdAt >= monthStart) revenueSummary.month += order.total;
  }

  const visitDays = new Map();
  const pageCounts = new Map();
  const sourceCounts = new Map();
  const deviceCounts = new Map();
  const funnelCounts = new Map();
  for (const event of analyticsEvents) {
    const day = event.createdAt.toISOString().slice(0, 10);
    if (event.kind === "page_view" || event.kind === "product_view") {
      const sessions = visitDays.get(day) || new Set();
      sessions.add(event.sessionId);
      visitDays.set(day, sessions);
    }
    if (event.path) pageCounts.set(event.path, (pageCounts.get(event.path) || 0) + 1);
    if (event.kind === "page_view" || event.kind === "product_view") {
      const source = event.source || "Direct";
      sourceCounts.set(source, (sourceCounts.get(source) || 0) + 1);
    }
    if (event.device) deviceCounts.set(event.device, (deviceCounts.get(event.device) || 0) + 1);
    funnelCounts.set(event.kind, (funnelCounts.get(event.kind) || 0) + 1);
  }
  const visitorTrend = [];
  for (let offset = 29; offset >= 0; offset--) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset));
    const day = date.toISOString().slice(0, 10);
    visitorTrend.push({ day, visitors: visitDays.get(day)?.size || 0 });
  }

  return NextResponse.json({
    abandonedCarts: [...carts.values()].map((cart) => ({
      items: cart.items,
      value: Math.round(cart.value * 100) / 100,
      products: [...cart.products],
      lastActivity: cart.lastActivity,
    })),
    lowStock: products.filter((product) => product.stockQuantity <= product.lowStockThreshold),
    failedPayments,
    activity,
    notifications,
    unreadNotifications: notifications.filter((notification) => !notification.readAt).length,
    siteEvents: events,
    visitors: visitors.length,
    activeVisitors: activeVisitors.length,
    maintenanceMode: maintenanceSetting?.value === "true",
    revenueByDay: [...revenueByDay].map(([day, revenue]) => ({ day, revenue })),
    revenueSummary,
    visitorTrend,
    topPages: [...pageCounts].map(([path, count]) => ({ path, count })).sort((a, b) => b.count - a.count).slice(0, 8),
    trafficSources: [...sourceCounts].map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count).slice(0, 8),
    deviceBreakdown: [...deviceCounts].map(([device, count]) => ({ device, count })).sort((a, b) => b.count - a.count),
    conversionFunnel: ["page_view", "product_view", "cart_add", "checkout_start", "booking_submission"].map((kind) => ({
      kind,
      count: funnelCounts.get(kind) || 0,
    })),
    analyticsSampled: analyticsEvents.length === 10000,
  });
}

export async function PATCH(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const body = await req.json();
  if (body.action === "maintenance" && typeof body.enabled === "boolean") {
    await prisma.siteContent.upsert({
      where: { key: "maintenanceMode" },
      update: { value: String(body.enabled) },
      create: { key: "maintenanceMode", value: String(body.enabled) },
    });
    await prisma.auditLog.create({
      data: { actor: "admin", action: "maintenance_mode_changed", detail: body.enabled ? "enabled" : "disabled" },
    });
  } else if (body.action === "read_all") {
    await prisma.adminNotification.updateMany({ where: { readAt: null }, data: { readAt: new Date() } });
  } else if (Number.isInteger(Number(body.id))) {
    await prisma.adminNotification.update({ where: { id: Number(body.id) }, data: { readAt: new Date() } });
  } else {
    return NextResponse.json({ error: "A valid notification action is required" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
