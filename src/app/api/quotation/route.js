import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CORE_TYPES,
  FINISH_OPTIONS,
  FRAME_TYPES,
  HARDWARE_PACKAGES,
  INSTALLATION_OPTIONS,
  WOOD_SPECIES,
  calculateWoodworkPrice,
} from "@/lib/pricingEngine";
import {
  CUSTOMIZER_FEATURES,
  CUSTOMIZER_TYPE_MULTIPLIERS,
  calculateCustomCommissionPrice,
} from "@/lib/customizerPricing";
import { detectCountry, countryToRegionCode } from "@/lib/region";
import { getCustomerId } from "@/lib/customerAuth";

class PricingValidationError extends Error {}

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const cleanText = (value, limit = 500) => (typeof value === "string" ? value.trim().slice(0, limit) : "");

function positiveNumber(value, label, max = 10000) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) {
    throw new PricingValidationError(`${label} must be a positive number no greater than ${max}`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > max) {
    throw new PricingValidationError(`${label} must be a positive number no greater than ${max}`);
  }
  return parsed;
}

function validQuantity(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) {
    throw new PricingValidationError("Quantity must be a whole number between 1 and 500");
  }
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
    throw new PricingValidationError("Quantity must be a whole number between 1 and 500");
  }
  return quantity;
}

async function calculateQuoteLine(config) {
  if (!isRecord(config)) {
    throw new PricingValidationError("Pricing details are missing. Re-add this BoQ item from the calculator before submitting.");
  }

  if (config.model === "customizer") {
    const materialSlug = cleanText(config.materialSlug, 100);
    const type = cleanText(config.type, 80);
    if (!Object.prototype.hasOwnProperty.call(CUSTOMIZER_TYPE_MULTIPLIERS, type)) {
      throw new PricingValidationError("Select a valid customizer product type");
    }

    const width = positiveNumber(config.width, "Width", 600);
    const height = positiveNumber(config.height, "Height", 400);
    const thickness = positiveNumber(config.thickness, "Thickness", 12);
    if (width < 10 || height < 10 || thickness < 1) {
      throw new PricingValidationError("Dimensions are below the minimum supported values");
    }

    const qty = validQuantity(config.qty);
    if (!Array.isArray(config.features) || config.features.length > CUSTOMIZER_FEATURES.length) {
      throw new PricingValidationError("Select valid customizer features");
    }
    const allowedFeatures = new Set(CUSTOMIZER_FEATURES.map(([name]) => name));
    const features = [...new Set(config.features)];
    if (features.some((feature) => typeof feature !== "string" || !allowedFeatures.has(feature))) {
      throw new PricingValidationError("One or more selected features are invalid");
    }

    const material = await prisma.material.findUnique({ where: { slug: materialSlug } });
    if (!material || !material.available) throw new PricingValidationError("The selected material is no longer available");
    const finish = cleanText(config.finish, 120);
    let availableFinishes;
    try {
      availableFinishes = JSON.parse(material.finishes || "[]");
    } catch {
      throw new PricingValidationError("The selected material has invalid finish settings");
    }
    if (!Array.isArray(availableFinishes) || (finish && !availableFinishes.includes(finish))) {
      throw new PricingValidationError("Select a finish available for this material");
    }
    const materialRate = Number(material.pricePerSqft);
    if (!Number.isFinite(materialRate) || materialRate < 0) {
      throw new PricingValidationError("The selected material does not have a valid configured rate");
    }

    const calculation = calculateCustomCommissionPrice({
      materialRate,
      type,
      width,
      height,
      thickness,
      qty,
      features,
    });
    if (!Number.isFinite(calculation.total) || calculation.total < 0) {
      throw new PricingValidationError("Could not calculate a valid quotation amount");
    }

    return {
      price: calculation.total,
      qty,
      width,
      height,
      material: material.name,
      finish,
      label: `${type} — ${material.name}`,
      detail: `${width}×${height}cm, ${thickness}cm thick${features.length ? ` · ${features.join(", ")}` : ""}`,
    };
  }

  if (config.model === "architectural") {
    const width = positiveNumber(config.width, "Width", 1000);
    const height = positiveNumber(config.height, "Height", 1000);
    const thicknessCm = positiveNumber(config.thicknessCm, "Thickness", 15);
    const qty = validQuantity(config.qty);
    const category = cleanText(config.category, 40);
    const unit = cleanText(config.unit, 20).toLowerCase();
    const woodSpeciesId = cleanText(config.woodSpeciesId, 60);
    const coreTypeId = cleanText(config.coreTypeId, 60);
    const finishId = cleanText(config.finishId, 60);
    const hardwareId = cleanText(config.hardwareId, 60);
    const frameId = cleanText(config.frameId, 60);
    const installationId = cleanText(config.installationId, 60);

    if (!["doors", "entrance-doors", "kitchens", "media-walls", "wardrobes", "furniture"].includes(category)) {
      throw new PricingValidationError("Select a valid product category");
    }
    if (!["cm", "in", "ft", "m", "sqft"].includes(unit)) {
      throw new PricingValidationError("Select a supported dimension unit");
    }
    if (width < 10 || height < 10 || thicknessCm < 2) {
      throw new PricingValidationError("Dimensions are below the minimum supported values");
    }
    if (!WOOD_SPECIES.some((option) => option.id === woodSpeciesId)
      || !CORE_TYPES.some((option) => option.id === coreTypeId)
      || !FINISH_OPTIONS.some((option) => option.id === finishId)
      || !HARDWARE_PACKAGES.some((option) => option.id === hardwareId)
      || !FRAME_TYPES.some((option) => option.id === frameId)
      || !INSTALLATION_OPTIONS.some((option) => option.id === installationId)) {
      throw new PricingValidationError("One or more selected pricing options are invalid");
    }

    const calculation = calculateWoodworkPrice({
      category,
      width,
      height,
      thicknessCm,
      unit,
      woodSpeciesId,
      coreTypeId,
      finishId,
      hardwareId,
      frameId,
      installationId,
      qty,
      currency: "AED",
    });
    const price = calculation.breakdownAED.total;
    if (!Number.isFinite(price) || price < 0) {
      throw new PricingValidationError("Could not calculate a valid quotation amount");
    }

    return {
      price,
      qty,
      width,
      height,
      material: calculation.selections.wood,
      finish: calculation.selections.finish,
      label: `${calculation.selections.wood} ${calculation.selections.category}`,
      detail: `${width}×${height}${unit}, ${thicknessCm}cm thick · ${calculation.selections.core} · ${calculation.selections.hardware}`,
    };
  }

  throw new PricingValidationError("A supported pricing configuration is required");
}

// Public: save a server-priced quotation and its CRM lead atomically.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
    }
    throw error;
  }
  if (!isRecord(body)) return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 40);
  const productType = cleanText(body.productType, 160);
  if (!name || !email || !productType) {
    return NextResponse.json({ error: "Name, email and product type are required" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const rawUtm = isRecord(body.utm) ? body.utm : {};
  const utm = Object.fromEntries(
    ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term", "fbclid"]
      .map((key) => [key, cleanText(rawUtm[key], 120)])
      .filter(([, value]) => value),
  );
  let lines;
  try {
    if (body.pricingConfig) {
      lines = [await calculateQuoteLine({ ...body.pricingConfig, finish: body.finish })];
    } else {
      if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
        throw new PricingValidationError("Add between 1 and 100 configured items before submitting");
      }
      lines = await Promise.all(body.items.map(async (item) => {
        if (!isRecord(item)) throw new PricingValidationError("Quote item must be an object");
        const calculated = await calculateQuoteLine(item.pricingConfig);
        return {
          ...calculated,
          label: cleanText(item.label, 180) || calculated.label,
          detail: cleanText(item.detail, 1000) || calculated.detail,
        };
      }));
    }
  } catch (error) {
    if (error instanceof PricingValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  const estimate = Math.round(lines.reduce((sum, line) => sum + line.price, 0) * 100) / 100;
  if (!Number.isFinite(estimate) || estimate < 0) {
    return NextResponse.json({ error: "Could not calculate a valid quotation amount" }, { status: 400 });
  }

  const detectedCountry = detectCountry(req);
  const country = cleanText(body.country, 100) || detectedCountry || "";
  const regionCode = cleanText(body.regionCode, 20) || countryToRegionCode(detectedCountry) || "";
  const landingPage = cleanText(body.landingPage, 200);
  const customerIdFromCookie = await getCustomerId(req);
  const customer = customerIdFromCookie
    ? await prisma.customer.findUnique({ where: { id: customerIdFromCookie }, select: { id: true } })
    : null;
  const customerId = customer?.id || null;
  const ref = `Q-${Date.now().toString(36).toUpperCase()}-${randomBytes(4).toString("hex").toUpperCase()}`;
  const notes = cleanText(body.notes, 4000) || (utm.utm_campaign ? `[utm] ${cleanText(utm.utm_campaign, 120)}` : "");

  const quotation = await prisma.$transaction(async (tx) => {
    const savedQuotation = await tx.quotation.create({
      data: {
        ref,
        name,
        email,
        phone,
        customerId,
        productType,
        material: lines.map((line) => line.material).filter(Boolean).join(", ").slice(0, 500),
        finish: lines.map((line) => line.finish).filter(Boolean).join(", ").slice(0, 500),
        width: lines.length === 1 ? lines[0].width : null,
        height: lines.length === 1 ? lines[0].height : null,
        qty: lines.length === 1 ? lines[0].qty : lines.length,
        notes,
        estimate,
        items: {
          create: lines.map((line) => ({
            label: line.label,
            detail: line.detail,
            price: line.price,
          })),
        },
      },
    });

    await tx.lead.create({
      data: {
        kind: "quotation",
        name,
        email,
        phone,
        message: `Quotation ${savedQuotation.ref} — ${productType}`,
        country,
        city: cleanText(body.city, 120),
        regionCode,
        landingPage,
        productInterest: productType,
        campaign: cleanText(utm.utm_campaign, 120),
        adset: cleanText(utm.utm_medium, 120),
        creative: cleanText(utm.utm_content, 120),
        source: cleanText(utm.utm_source, 60),
        utm: JSON.stringify(utm),
      },
    });

    return savedQuotation;
  });

  return NextResponse.json({ ok: true, ref: quotation.ref, estimate }, { status: 201 });
}

// Customers can retrieve only quotations associated with their account.
export async function GET(req) {
  const customerId = await getCustomerId(req);
  if (!customerId) return NextResponse.json({ error: "Sign in to view your quotations" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref");
  if (!ref) return NextResponse.json({ quotations: [] });

  const quotation = await prisma.quotation.findFirst({
    where: { ref, customerId },
    include: { items: true },
  });
  if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ quotation });
}
