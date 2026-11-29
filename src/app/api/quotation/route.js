import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const cookieId = (req) => Number((req.headers.get("cookie") || "").match(/inspire_customer=(\d+)/)?.[1]) || null;

// Public: submit a quotation request
export async function POST(req) {
  const body = await req.json();
  if (!body.name || !body.email || !body.productType) {
    return NextResponse.json({ error: "Name, email and product type are required" }, { status: 400 });
  }
  const count = await prisma.quotation.count();
  // Attribution: record campaign context so quotation → order conversion stays traceable.
  const utm = body.utm && typeof body.utm === "object" ? body.utm : {};
  const quotation = await prisma.quotation.create({
    data: {
      ref: "Q-" + String(1000 + count + 1),
      name: body.name,
      email: body.email,
      phone: body.phone || "",
      customerId: cookieId(req),
      productType: body.productType,
      material: body.material || "",
      finish: body.finish || "",
      width: body.width ? Number(body.width) : null,
      height: body.height ? Number(body.height) : null,
      qty: Number(body.qty) || 1,
      notes: body.notes || (utm.utm_campaign ? "[utm] " + utm.utm_campaign : ""),
      estimate: body.estimate ? Number(body.estimate) : null,
      items: body.items ? { create: body.items.map(i => ({ label: i.label || "Custom item", detail: i.detail || "", price: Number(i.price) || 0 })) } : undefined,
    },
  });
  // Mirror into the lead CRM with full attribution
  try {
    const { detectCountry, countryToRegionCode } = await import("@/lib/region");
    await prisma.lead.create({
      data: {
        kind: "quotation", name: body.name, email: body.email, phone: body.phone || "",
        message: "Quotation " + quotation.ref + " — " + body.productType,
        country: body.country || detectCountry(req) || "",
        regionCode: body.regionCode || countryToRegionCode(detectCountry(req)) || "",
        landingPage: String(body.landingPage || "").slice(0, 200),
        productInterest: body.productType,
        campaign: String(utm.utm_campaign || "").slice(0, 120),
        adset: String(utm.utm_medium || "").slice(0, 120),
        creative: String(utm.utm_content || "").slice(0, 120),
        source: String(utm.utm_source || "").slice(0, 60),
        utm: JSON.stringify(utm),
        customerId: cookieId(req),
      },
    });
  } catch {}
  return NextResponse.json({ ok: true, ref: quotation.ref });
}

// Owner of quote can view their own
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref");
  if (ref) {
    const q = await prisma.quotation.findUnique({ where: { ref }, include: { items: true } });
    if (!q) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ quotation: q });
  }
  return NextResponse.json({ quotations: [] });
}
