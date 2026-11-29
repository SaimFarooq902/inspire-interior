import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { detectCountry, countryToRegionCode } from "@/lib/region";

// UTM / Meta click identifiers that map onto Lead attribution fields
const UTM_MAP = {
  utm_source: "source", utm_campaign: "campaign", utm_medium: "adset",
  utm_content: "creative", utm_term: "productInterest",
};

function readCookie(req, name) {
  return (req.headers.get("cookie") || "").match(new RegExp(name + "=(\\d+)"))?.[1];
}

// Contact / consultation / support / whatsapp leads with full attribution
export async function POST(req) {
  const body = await req.json();
  const { name, email, message, kind } = body;
  if (!name || !email || !message) {
    return NextResponse.json({ error: "Name, email and message are required" }, { status: 400 });
  }
  if (kind === "support") {
    const t = await prisma.supportTicket.create({
      data: { name, email, subject: body.subject || "Support request", message, customerId: Number(readCookie(req, "inspire_customer")) || null },
    });
    return NextResponse.json({ ok: true, ticketId: t.id });
  }

  // Attribution: UTM parameters from the page, Meta click id, geo region.
  const attribution = {};
  for (const [k, field] of Object.entries(UTM_MAP)) {
    if (body.utm?.[k]) attribution[field] = String(body.utm[k]).slice(0, 120);
  }
  if (body.utm?.fbclid || body.metaClickId) attribution.notes = "fbclid=" + String(body.utm?.fbclid || body.metaClickId).slice(0, 64);
  if (body.source && !attribution.source) attribution.source = String(body.source).slice(0, 60);

  const countryHeader = detectCountry(req);
  const lead = await prisma.lead.create({
    data: {
      kind: kind || "contact",
      name, email,
      phone: body.phone || "",
      message,
      // attribution
      country: body.country || countryHeader || "",
      city: body.city || "",
      regionCode: body.regionCode || countryToRegionCode(countryHeader) || "",
      landingPage: String(body.landingPage || "").slice(0, 200),
      productInterest: attribution.productInterest || String(body.productInterest || "").slice(0, 120),
      campaign: attribution.campaign || "",
      adset: attribution.adset || "",
      creative: attribution.creative || "",
      source: attribution.source || (body.metaClickId ? "meta" : ""),
      utm: JSON.stringify(body.utm || {}),
    },
  });
  return NextResponse.json({ ok: true, leadId: lead.id });
}
