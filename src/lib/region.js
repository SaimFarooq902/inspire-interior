import { prisma } from "./prisma";

/**
 * Regional business context.
 * The business operates in the UAE; development is remote (Pakistan).
 * Every region is database-configured — the platform never hardcodes a market.
 */

// Privacy-conscious geolocation: read Cloudflare/Vercel country headers only.
export function detectCountry(req) {
  const h = req.headers;
  return h.get("cf-ipcountry") || h.get("x-vercel-ip-country") || h.get("x-country-code") || "";
}

export function countryToRegionCode(cc) {
  const map = { AE: "uae", PK: "pk", SA: "sa", QA: "qa", OM: "om", BH: "bh", KW: "kw", GB: "uk" };
  return map[cc?.toUpperCase()] || "intl";
}

export async function getRegions() {
  return prisma.region.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
}

export async function getRegion(code) {
  return prisma.region.findUnique({ where: { code } });
}

// Convert an AED base price for display only. Final transactions always use
// the explicitly configured price and currency rules in checkout/quotations.
export function displayPrice(baseAED, region) {
  if (!region) return { amount: baseAED, currency: "AED" };
  const rate = region.exchangeRate || 1;
  let amount = baseAED * rate;
  if (region.currency === "KWD" || region.currency === "BHD" || region.currency === "OMR") amount = Math.round(amount * 1000) / 1000;
  else amount = Math.round(amount);
  return { amount, currency: region.currency };
}

export function formatPrice(amount, currency) {
  const symbols = { AED: "AED ", PKR: "PKR ", SAR: "SAR ", QAR: "QAR ", OMR: "OMR ", BHD: "BHD ", KWD: "KWD ", GBP: "£", USD: "$" };
  const s = symbols[currency] ?? currency + " ";
  return s + Number(amount).toLocaleString("en", { maximumFractionDigits: currency === "KWD" || currency === "BHD" || currency === "OMR" ? 3 : 0 });
}

// Products available in a region (regions is a JSON array on Product)
export function productAvailableIn(product, regionCode) {
  try {
    const list = JSON.parse(product.regions || '["uae","pk","intl"]');
    return list.includes(regionCode) || list.includes("all");
  } catch {
    return true;
  }
}

export async function getZones(regionCode) {
  return prisma.deliveryZone.findMany({ where: { regionCode, active: true } });
}

// Marketing landing pages by region
export async function getLandingPages(regionCode) {
  return prisma.landingPage.findMany({ where: { regionCode, active: true } });
}
