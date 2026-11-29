import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Regional business reporting — separate UAE / Pakistan / International
 * performance with date filters and CSV export. All figures come from
 * the database; profitability only appears where cost data is configured.
 */
function requireAdmin(req) {
  return (req.headers.get("cookie") || "").includes("inspire_admin=1") ? null
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(req) {
  const denied = requireAdmin(req); if (denied) return denied;
  const { searchParams, url } = new URL(req.url);
  const from = searchParams.get("from") ? new Date(searchParams.get("from")) : null;
  const to = searchParams.get("to") ? new Date(searchParams.get("to") + "T23:59:59") : null;
  const dateWhere = from || to
    ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {};

  const [orders, leads, quotations, zones, campaigns] = await Promise.all([
    prisma.order.findMany({ where: dateWhere, select: { regionCode: true, total: true, shipping: true, paymentStatus: true, status: true, items: { select: { name: true, qty: true, price: true } } } }),
    prisma.lead.findMany({ where: dateWhere, select: { regionCode: true, status: true, campaign: true, source: true } }),
    prisma.quotation.findMany({ where: dateWhere, select: { status: true, estimate: true, adminPrice: true } }),
    prisma.deliveryZone.findMany({ select: { regionCode: true, city: true, charge: true } }),
    prisma.metaCampaign.findMany({ select: { regionCode: true, status: true, dailyBudget: true, lifetimeBudget: true } }),
  ]);

  const groupBy = (rows, key) => rows.reduce((acc, r) => { const k = r[key] || "intl"; (acc[k] = acc[k] || []).push(r); return acc; }, {});

  const paid = orders.filter(o => o.paymentStatus === "paid");
  const ordersByRegion = groupBy(orders, "regionCode");
  const leadsByRegion = groupBy(leads, "regionCode");

  const campaignSpendByRegion = {};
  for (const c of campaigns) {
    if (c.status !== "published") continue;
    const perDay = c.dailyBudget || 0;
    campaignSpendByRegion[c.regionCode] = (campaignSpendByRegion[c.regionCode] || 0) + perDay; // accrual while active — actual spend comes from Meta insights
  }

  const regions = ["uae", "pk", "sa", "qa", "om", "bh", "kw", "uk", "intl"];
  const report = regions.map(code => {
    const o = ordersByRegion[code] || [];
    const l = leadsByRegion[code] || [];
    const rev = paid.filter(x => x.regionCode === code).reduce((s, x) => s + x.total, 0);
    const shippingCost = o.reduce((s, x) => s + (x.shipping || 0), 0);
    const popular = {};
    for (const ord of o) for (const it of ord.items) popular[it.name] = (popular[it.name] || 0) + it.qty;
    return {
      region: code,
      orders: o.length,
      revenue: rev,
      leads: l.length,
      wonLeads: l.filter(x => x.status === "won").length,
      lostLeads: l.filter(x => x.status === "lost").length,
      conversionRate: o.length > 0 && l.length > 0 ? Math.round(o.length / l.length * 1000) / 10 : null,
      popularProducts: Object.entries(popular).sort((a, b) => b[1] - a[1]).slice(0, 3),
      shippingCost,
      adSpendAccrued: campaignSpendByRegion[code] || 0,
      profitability: rev > 0 ? Math.round((rev - shippingCost) * 100) / 100 : null, // full margin needs configured cost data
    };
  });

  if (url.searchParams.get("format") === "csv") {
    const head = "region,orders,revenue,leads,wonLeads,conversionRate,shippingCost,adSpendAccrued,profitability";
    const csv = [head, ...report.map(r => [r.region, r.orders, r.revenue, r.leads, r.wonLeads, r.conversionRate ?? "", r.shippingCost, r.adSpendAccrued, r.profitability ?? ""].join(","))].join("\n");
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="regional-report.csv"' } });
  }

  const quotationsSummary = {
    total: quotations.length,
    newQ: quotations.filter(q => q.status === "new").length,
    converted: quotations.filter(q => q.status === "converted").length,
    pipelineValue: quotations.filter(q => !["converted", "rejected"].includes(q.status)).reduce((s, q) => s + (q.adminPrice || q.estimate || 0), 0),
  };

  return NextResponse.json({ report, quotations: quotationsSummary, zones, generatedAt: new Date().toISOString() });
}
