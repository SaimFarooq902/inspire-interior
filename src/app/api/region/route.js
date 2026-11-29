import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { detectCountry, countryToRegionCode } from "@/lib/region";

/**
 * Regional business context API.
 * Privacy-conscious: no IP lookups, no third-party geo calls — only the
 * country header already provided by the edge/CDN (Cloudflare / Vercel),
 * plus the visitor's own saved preference.
 */
export async function GET(req) {
  const preferred = (req.headers.get("cookie") || "").match(/inspire_region=([a-z]+)/)?.[1];
  const detected = countryToRegionCode(detectCountry(req));
  const code = preferred || detected || "uae";

  const [regions, region, zones] = await Promise.all([
    prisma.region.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.region.findUnique({ where: { code } }),
    prisma.deliveryZone.findMany({ where: { active: true } }),
  ]);

  const active = region && region.active ? region : (regions.find(r => r.active) || null);

  return NextResponse.json({
    detectedRegionCode: detected,      // what geo suggested (may be empty)
    selectedRegionCode: code,
    source: preferred ? "preference" : (detected ? "geo-header" : "default"),
    region: active ? {
      code: active.code, name: active.name, currency: active.currency,
      exchangeRate: active.exchangeRate, vatPercent: active.vatPercent,
      whatsapp: active.whatsapp, phone: active.phone, email: active.email,
      languages: safeList(active.languages), rtlSupport: active.rtlSupport,
    } : null,
    zones: zones.filter(z => z.regionCode === active?.code),
    regions: regions.map(r => ({ code: r.code, name: r.name, currency: r.currency, languages: safeList(r.languages) })),
  });
}

// Save the visitor's explicit market choice (manual selection is always available).
export async function POST(req) {
  const { code } = await req.json().catch(() => ({}));
  const region = await prisma.region.findUnique({ where: { code: String(code || "") } });
  if (!region || !region.active) return NextResponse.json({ error: "Unknown region" }, { status: 400 });
  const res = NextResponse.json({ ok: true, regionCode: region.code, currency: region.currency });
  res.cookies.set("inspire_region", region.code, { path: "/", maxAge: 60 * 60 * 24 * 180, sameSite: "lax" });
  return res;
}

function safeList(s) { try { return JSON.parse(s || "[]"); } catch { return []; } }
