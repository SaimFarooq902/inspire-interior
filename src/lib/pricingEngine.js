/**
 * Centralized, decimal-safe pricing engine for custom architectural woodwork.
 * Used by both frontend calculator, BoQ engine, and backend validation.
 */

// Exchange rates relative to base AED (1.00 AED)
// Can be updated from database / API
export const DEFAULT_RATES = {
  AED: 1.0,
  PKR: 75.8,
  SAR: 1.02,
  USD: 0.272,
  QAR: 0.99,
  OMR: 0.105,
  BHD: 0.103,
  KWD: 0.082,
  GBP: 0.21,
};

export const CURRENCY_SYMBOLS = {
  AED: "AED ",
  PKR: "PKR ",
  SAR: "SAR ",
  USD: "$",
  GBP: "£",
  QAR: "QAR ",
  OMR: "OMR ",
  BHD: "BHD ",
  KWD: "KWD ",
};

/**
 * Standard wood species & base rates per square foot in base currency (AED)
 */
export const WOOD_SPECIES = [
  { id: "burma-teak", name: "Burma Teak (Solid Wood)", rateSqft: 185, grainClass: "teak", origin: "Myanmar", density: "Hardwood", moisture: "10-12%" },
  { id: "american-walnut", name: "American Walnut (Solid Wood)", rateSqft: 165, grainClass: "walnut", origin: "North America", density: "Dense Hardwood", moisture: "8-10%" },
  { id: "white-oak", name: "Natural White Oak (Solid Wood)", rateSqft: 140, grainClass: "oak", origin: "Europe / USA", density: "Hardwood", moisture: "9-11%" },
  { id: "ash-wood", name: "European Ash (Solid Wood)", rateSqft: 110, grainClass: "ash", origin: "Europe", density: "Medium-Hard", moisture: "10-12%" },
  { id: "deodar", name: "Deodar Cedar (Himalayan Solid Wood)", rateSqft: 125, grainClass: "deodar", origin: "Northern Pakistan / Himalayas", density: "Aromatic Softwood", moisture: "11-13%" },
  { id: "mahogany", name: "Honduran Mahogany (Solid Wood)", rateSqft: 135, grainClass: "mahogany", origin: "Central America", density: "Dense Hardwood", moisture: "10-12%" },
  { id: "semi-solid-veneer", name: "Semi-Solid Engineered Core + Natural Veneer", rateSqft: 85, grainClass: "veneer", origin: "Engineered", density: "Composite", moisture: "8-10%" },
  { id: "marine-ply", name: "Boiling Water Resistant Marine Ply + Laminate", rateSqft: 65, grainClass: "marine", origin: "Commercial", density: "Laminated Sheet", moisture: "7-9%" },
  { id: "mdf-matte-pu", name: "High Density Moisture-Resistant MDF (Matte PU)", rateSqft: 55, grainClass: "mdf", origin: "Engineered", density: "High Density Fibre", moisture: "6-8%" },
];

export const CORE_TYPES = [
  { id: "solid-core", name: "100% Solid Timber Core", multiplier: 1.0, description: "Solid kiln-dried stiles and rails with matching solid infill" },
  { id: "semi-solid", name: "Tubular Acoustic Particleboard Core", multiplier: 0.82, description: "German Sauerland acoustic tubular core, 32dB rated" },
  { id: "honeycomb", name: "Lightweight High-Tensile Honeycomb", multiplier: 0.65, description: "Lightweight interior partition core for wardrobe doors" },
  { id: "fire-rated-30", name: "FD30 Certified Fire & Smoke Core", multiplier: 1.35, description: "Halspan 30-minute certified fire resistance core" },
];

export const FINISH_OPTIONS = [
  { id: "natural-matte-polyurethane", name: "Natural Matte Polyurethane (Italian PU)", addedSqft: 18, colorHex: "#3A2A1E" },
  { id: "open-grain-walnut-stain", name: "Open Grain Walnut Hand-Rubbed Oil", addedSqft: 22, colorHex: "#2E1C12" },
  { id: "high-gloss-piano-lacquer", name: "High Gloss 100% Mirror Piano Finish", addedSqft: 38, colorHex: "#15100E" },
  { id: "wire-brushed-ceruse-oak", name: "Wire-Brushed White Ceruse Texture", addedSqft: 28, colorHex: "#7C6A54" },
  { id: "classic-french-polish", name: "Classic Shellac Hand-French Polish", addedSqft: 32, colorHex: "#472A17" },
  { id: "ultra-matte-charcoal", name: "Ultra-Matte Architectural Charcoal PU", addedSqft: 24, colorHex: "#1E1E20" },
];

export const HARDWARE_PACKAGES = [
  { id: "standard-concealed", name: "Concealed 3D Adjustable Hinges + Magnetic Latch (German)", price: 420 },
  { id: "luxury-brass-pull", name: "Heavy Solid Cast Brass Pull Handles + Mortise Cylinder", price: 850 },
  { id: "smart-biometric", name: "Integrated Smart Biometric / RFID Lock Preparation", price: 1250 },
  { id: "minimal-magnetic", name: "Minimalist Flush Magnetic Touch-Latch System", price: 320 },
  { id: "none", name: "Supply Without Hardware (Prep Only)", price: 0 },
];

export const FRAME_TYPES = [
  { id: "solid-wood-rebated", name: "Solid Matching Hardwood Rebated Frame + Architrave (10cm)", addedPrice: 480 },
  { id: "concealed-aluminum-flush", name: "Concealed Flush Aluminum Sub-Frame (Frameless Look)", addedPrice: 720 },
  { id: "engineered-wrapped", name: "Veneer-Wrapped Engineered Hardwood Frame", addedPrice: 320 },
  { id: "door-leaf-only", name: "Door Leaf Only (Fit to Existing Frame)", addedPrice: 0 },
];

export const INSTALLATION_OPTIONS = [
  { id: "site-turnkey", name: "Turnkey Site Survey, Delivery & Master Joiner Installation", rateMultiplier: 0.15, minCharge: 350 },
  { id: "supply-only", name: "Supply Only (Carefully Critted & Dispatched)", rateMultiplier: 0, minCharge: 0 },
];

/**
 * Unit conversions to square feet
 */
export function normalizeToSquareFeet(width, height, unit = "cm") {
  const w = Math.max(0, Number(width) || 0);
  const h = Math.max(0, Number(height) || 0);
  switch (unit.toLowerCase()) {
    case "in":
    case "inch":
    case "inches":
      return (w * h) / 144.0;
    case "ft":
    case "feet":
      return w * h;
    case "m":
    case "meter":
    case "meters":
      return w * h * 10.7639104;
    case "sqft":
      return w; // width holds direct sqft
    case "cm":
    case "centimeters":
    default:
      return (w / 100.0) * (h / 100.0) * 10.7639104;
  }
}

/**
 * Central Price Calculator Function
 * Returns detailed breakdown in base currency (AED) and converted currency
 */
export function calculateWoodworkPrice({
  category = "doors", // doors, kitchens, media-walls, wardrobes, furniture
  width = 90,
  height = 220,
  thicknessCm = 4.5,
  unit = "cm",
  woodSpeciesId = "burma-teak",
  coreTypeId = "solid-core",
  finishId = "natural-matte-polyurethane",
  hardwareId = "standard-concealed",
  frameId = "solid-wood-rebated",
  installationId = "site-turnkey",
  qty = 1,
  currency = "AED",
  customExchangeRate = null,
}) {
  const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
  const sqft = normalizeToSquareFeet(width, height, unit);

  // Category multiplier
  const catMultMap = {
    doors: 1.0,
    "entrance-doors": 1.18,
    kitchens: 1.35,
    "media-walls": 1.25,
    wardrobes: 1.15,
    furniture: 1.2,
  };
  const categoryMultiplier = catMultMap[category] || 1.0;

  // Selected components
  const wood = WOOD_SPECIES.find(w => w.id === woodSpeciesId) || WOOD_SPECIES[0];
  const core = CORE_TYPES.find(c => c.id === coreTypeId) || CORE_TYPES[0];
  const finish = FINISH_OPTIONS.find(f => f.id === finishId) || FINISH_OPTIONS[0];
  const hardware = HARDWARE_PACKAGES.find(h => h.id === hardwareId) || HARDWARE_PACKAGES[0];
  const frame = FRAME_TYPES.find(fr => fr.id === frameId) || FRAME_TYPES[0];
  const install = INSTALLATION_OPTIONS.find(i => i.id === installationId) || INSTALLATION_OPTIONS[0];

  // Thickness factor: baseline 4.5cm. Each additional cm adds 8% timber volume.
  const thicknessVolFactor = 1.0 + Math.max(0, (Number(thicknessCm) - 4.5) * 0.08);

  // Base raw timber calculation
  const baseTimberRate = wood.rateSqft * core.multiplier * categoryMultiplier * thicknessVolFactor;
  const baseTimberTotal = sqft * baseTimberRate;

  // Finish labor & material charges
  const finishTotal = sqft * finish.addedSqft;

  // Hardware & Frame
  const hardwareTotal = hardware.price;
  const frameTotal = frame.addedPrice;

  // Leaf subtotal before installation
  const leafSubtotal = baseTimberTotal + finishTotal + hardwareTotal + frameTotal;

  // Installation
  let installTotal = 0;
  if (install.rateMultiplier > 0) {
    installTotal = Math.max(install.minCharge, leafSubtotal * install.rateMultiplier);
  }

  // Unit total & Grand total
  const unitTotalAED = Math.round((leafSubtotal + installTotal) * 100) / 100;
  const totalAED = Math.round(unitTotalAED * safeQty * 100) / 100;

  // Exchange conversion
  const rate = customExchangeRate || DEFAULT_RATES[currency] || 1.0;
  let unitTotalConverted = unitTotalAED * rate;
  let totalConverted = totalAED * rate;

  if (["KWD", "BHD", "OMR"].includes(currency)) {
    unitTotalConverted = Math.round(unitTotalConverted * 1000) / 1000;
    totalConverted = Math.round(totalConverted * 1000) / 1000;
  } else {
    unitTotalConverted = Math.round(unitTotalConverted);
    totalConverted = Math.round(totalConverted);
  }

  const symbol = CURRENCY_SYMBOLS[currency] || currency + " ";

  return {
    dimensions: {
      width,
      height,
      thicknessCm,
      unit,
      sqft: Math.round(sqft * 100) / 100,
    },
    selections: {
      category,
      wood: wood.name,
      core: core.name,
      finish: finish.name,
      hardware: hardware.name,
      frame: frame.name,
      installation: install.name,
      qty: safeQty,
    },
    breakdownAED: {
      sqft: Math.round(sqft * 100) / 100,
      baseTimber: Math.round(baseTimberTotal),
      finish: Math.round(finishTotal),
      hardware: hardwareTotal,
      frame: frameTotal,
      installation: Math.round(installTotal),
      unitTotal: unitTotalAED,
      total: totalAED,
    },
    pricing: {
      currency,
      rate,
      symbol,
      unitPrice: unitTotalConverted,
      totalPrice: totalConverted,
      formattedUnitPrice: `${symbol}${Number(unitTotalConverted).toLocaleString("en")}`,
      formattedTotalPrice: `${symbol}${Number(totalConverted).toLocaleString("en")}`,
    },
  };
}
