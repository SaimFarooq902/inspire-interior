import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();

const img = (slug, w = 1200, h = 900) =>
  `https://images.unsplash.com/${slug}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

const local = (path) => path;

const products = [
  ["Palladio Walnut Main Door", "doors", 12900, 15900, "photo-1581858726788-62bc3a5a5b5a", "Solid walnut", true, true, false],
  ["Andalusia Carved Entry Door", "doors", 9800, 11800, "photo-1600585154340-be6161a56a0c", "Teak & brass", true, true, false],
  ["Modena Sliding Wardrobe", "wardrobes", 7400, 8600, "photo-1595526114035-0d45ed16cfbf", "Oak veneer", false, true, true],
  ["Veneto Walk-In Wardrobe", "wardrobes", 15600, null, "photo-1558998706-8a047a3d5aa1", "Ash & smoked glass", false, false, true],
  ["Catania Executive Desk", "furniture", 5200, 6400, "photo-1518455027359-f3f8164ba6bd", "Walnut & leather", true, true, false],
  ["Sorrento Lounge Sofa", "furniture", 8900, null, "photo-1555041469-a586c61ea9bc", "Bouclé & oak", false, false, true],
  ["Firenze Dining Table", "furniture", 6700, 7900, "photo-1617806118233-18e1de242200", "Marble & oak", true, true, false],
  ["Milano Matte Kitchen", "kitchens", 38500, 44000, "photo-1556911220-e15b29be8c8f", "Matte lacquer", true, true, false],
  ["Tivoli Island Kitchen", "kitchens", 45200, null, "photo-1600566753190-17f0baa2a6c3", "Stone & walnut", false, true, true],
  ["Verona Glass Display Unit", "furniture", 3400, 4100, "photo-1594026112284-02bb6f3352fe", "Glass & brass", false, false, true],
  ["Amalfi Interior Design Package", "interior-design", 25000, null, "photo-1618221195710-dd6b41faaea6", "Full service", false, true, true],
  ["Riviera Custom Villa Project", "custom-projects", 120000, null, "photo-1600607687939-ce8a6c25118c", "Bespoke", false, true, true],
];

async function main(initialAdminPassword) {
  await prisma.orderItem.deleteMany();
  await prisma.paymentEvent.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.productionUpdate.deleteMany();
  await prisma.productionJob.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.service.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.project.deleteMany();
  await prisma.socialPost.deleteMany();
  await prisma.siteContent.deleteMany();
  await prisma.adminUser.deleteMany();

  for (const [name, category, price, compareAt, photo, material, featured, bestSeller, newArrival] of products) {
    await prisma.product.create({
      data: {
        name, category, price, compareAt: compareAt || null, material,
        featured, bestSeller, newArrival,
        sku: "INS-" + name.split(" ").map(w => w[0]).join("").toUpperCase() + "-" + Math.floor(1000 + Math.random() * 9000),
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: "Hand-crafted in our Dubai atelier from sustainably sourced timber, finished with museum-grade detailing and a lifetime structural warranty.",
        image: img(photo),
        gallery: JSON.stringify([img(photo), img(photo, 900, 1200)]),
      },
    });
  }

  const cats = [
    ["Doors", "doors", "door", "photo-1502005229762-cf1b2da7c5d6"],
    ["Furniture", "furniture", "sofa", "photo-1555041469-a586c61ea9bc"],
    ["Kitchens", "kitchens", "chef", "photo-1556911220-e15b29be8c8f"],
    ["Wardrobes", "wardrobes", "shirt", "photo-1595526114035-0d45ed16cfbf"],
    ["Interior Design", "interior-design", "ruler", "photo-1618221195710-dd6b41faaea6"],
    ["Custom Projects", "custom-projects", "pencil-ruler", "photo-1600607687939-ce8a6c25118c"],
  ];
  for (let i = 0; i < cats.length; i++) {
    const [name, slug, icon, photo] = cats[i];
    await prisma.category.create({ data: { name, slug, icon, image: img(photo, 800, 800), sortOrder: i } });
  }

  await prisma.banner.createMany({
    data: [
      {
        slot: "home", style: "seasonal", title: "The Dubai Season of Craft",
        subtitle: "Up to 30% off signature collections. Limited to the first 50 commissions this season.",
        discount: "30% OFF", ctaText: "Shop the season", ctaHref: "/shop",
        image: local("/products/riviera-custom-villa-project.jpg"), video: "",
        endsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21), sortOrder: 0,
      },
      {
        slot: "home", style: "craft", title: "Where Grain Meets Genius",
        subtitle: "Every joint planed, every curve sanded by hand in our Al Quoz atelier.",
        ctaText: "Discover our craft", ctaHref: "/story",
        image: local("/site/1600585154340-be6161a56a0c.jpg"), sortOrder: 1,
      },
      {
        slot: "home", style: "interior", title: "Interiors That Hold Their Silence",
        subtitle: "",
        ctaText: "Explore the collection", ctaHref: "/shop",
        image: local("/products/milano-matte-kitchen.jpg"), sortOrder: 2,
      },
    ],
  });

  await prisma.service.createMany({
    data: [
      { title: "Regional Delivery", desc: "White-glove delivery across the UAE & GCC.", icon: "truck", sortOrder: 0 },
      { title: "Secure Payments", desc: "Encrypted checkout. Cards, transfer & cash on delivery.", icon: "lock", sortOrder: 1 },
      { title: "Easy Returns", desc: "14-day returns on standard collections.", icon: "return", sortOrder: 2 },
      { title: "Customer Support", desc: "Concierge care, 6 days a week.", icon: "headset", sortOrder: 3 },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      { name: "Layla Al Marzooqi", location: "Emirates Hills, Dubai", quote: "The front door alone changed the character of our villa. Guests stop before they ring the bell.", rating: 5 },
      { name: "Omar Haddad", location: "Saadiyat, Abu Dhabi", quote: "Precision I've only seen in Italian workshops — delivered, installed and finished in three weeks.", rating: 5 },
      { name: "Sarah Whitfield", location: "Jumeirah Golf Estates", quote: "Our kitchen is now the heart of the house. The walnut grain is breathtaking.", rating: 5 },
    ],
  });

  await prisma.project.createMany({
    data: [
      { title: "Palm Jumeirah Signature Villa", location: "Dubai", image: img("photo-1600596542815-ffad4c1539a9", 1000, 750), beforeImg: img("photo-1600566753190-17f0baa2a6c3", 800, 600), afterImg: img("photo-1600607687920-4e2a09cf159d", 800, 600), desc: "Full interior fit-out — 14 bespoke rooms.", sortOrder: 0 },
      { title: "Al Bateen Majlis Restoration", location: "Abu Dhabi", image: img("photo-1600210492486-724fe5c67fb0", 1000, 750), beforeImg: img("photo-1600210491369-e753d80a41f3", 800, 600), afterImg: img("photo-1600121848594-d8644e57abab", 800, 600), desc: "Heritage woodwork, reimagined.", sortOrder: 1 },
      { title: "District One Penthouse", location: "MBR City, Dubai", image: img("photo-1600566752355-35792bedcfea", 1000, 750), beforeImg: img("photo-1586023492125-27b2c045efd7", 800, 600), afterImg: img("photo-1615529182904-14819c35db37", 800, 600), desc: "Walnut wall panelling & lounge suite.", sortOrder: 2 },
    ],
  });

  await prisma.socialPost.createMany({
    data: [
      { platform: "instagram", kind: "reel", image: local("/products/palladio-walnut-main-door.jpg"), caption: "Behind the grain — the Palladio arch.", link: "https://instagram.com", sortOrder: 0 },
      { platform: "instagram", kind: "photo", image: local("/products/andalusia-carved-entry-door.jpg"), caption: "Andalusia door — architectural entrance.", link: "https://instagram.com", sortOrder: 1 },
      { platform: "facebook", kind: "photo", image: local("/products/milano-matte-kitchen.jpg"), caption: "Milano kitchen — final reveal.", link: "https://facebook.com", sortOrder: 2 },
      { platform: "instagram", kind: "photo", image: local("/site/1600585154340-be6161a56a0c.jpg"), caption: "Architectural interior finish.", link: "", sortOrder: 3 },
      { platform: "instagram", kind: "photo", image: local("/products/riviera-custom-villa-project.jpg"), caption: "Villa lounge & wall detailing.", link: "", sortOrder: 4 },
      { platform: "facebook", kind: "reel", image: local("/products/verona-glass-display-unit.jpg"), caption: "Glass & brass — Verona details.", link: "https://facebook.com", sortOrder: 5 },
    ],
  });

  const content = {
    hero_eyebrow: "Dubai · Handcrafted Since 2009",
    hero_title: "Doors & Interiors\nWorth Coming Home To",
    hero_desc: "Inspire Interiors crafts bespoke doors, kitchens, wardrobes and furniture for the UAE's most distinguished homes — designed with you, built by master hands.",
    hero_image: img("photo-1600585154340-be6161a56a0c", 2000, 1200),
    phone: "+966501967501",
    email: "hello@inspireinteriors.ae",
    address: "Al Quoz Industrial 3, Dubai, UAE",
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    popup_title: "Join the Inner Circle",
    popup_text: "Private previews, atelier stories and seasonal offers — once a month, never more.",
  };
  for (const [key, value] of Object.entries(content)) {
    await prisma.siteContent.create({ data: { key, value } });
  }

  await prisma.adminUser.create({
    data: { username: "admin", password: await bcrypt.hash(initialAdminPassword, 12), mustChangePassword: true },
  });

  console.log("Seed complete ✔");
}

// ---- Phase-2 extension seed (idempotent, appends new tables only) ----
async function seedExtras() {
  if (await prisma.material.count() === 0) {
    const mats = [
      ["Burma Teak", "burma-teak", "Naturally oil-rich hardwood with golden grain; outstanding outdoor and marine durability.", "#9A6A3B", "Natural, Teak Oil, Matte Polish", 42],
      ["American Walnut", "american-walnut", "Deep chocolate grain, prized for luxury doors, panelling and statement furniture.", "#5C3A21", "Natural Matte, Satin Lacquer, High Gloss", 55],
      ["White Oak", "white-oak", "Light, honeyed warmth; excellent stability for kitchens and wardrobes.", "#B08D6A", "Natural, Whitewash, Smoked", 48],
      ["Ash Wood", "ash-wood", "Pale, straight-grained and strong — ideal for contemporary profiles.", "#C9AE8C", "Natural, Stained, Lacquer", 38],
      ["Mahogany", "mahogany", "Regal crimson-brown hardwood for classical joinery and library panelling.", "#6E3418", "French Polish, Matte, Gloss", 58],
      ["Deodar", "deodar", "Fragrant Himalayan cedar; aromatic, insect-resistant and dimensionally stable.", "#A97B4F", "Natural, Wax Finish, Varnish", 30],
      ["Marine Grade Plywood", "marine-ply", "BWP-grade plywood certified for high-humidity kitchens and bathrooms.", "#C8A97E", "Laminate, Veneer, PU", 26],
      ["HDF (High Density Fibre)", "hdf", "Dense, smooth engineered board — perfect for machined door skins.", "#D8C3A0", "Primer, Paint, Foil", 18],
      ["MDF (Medium Density Fibre)", "mdf", "Versatile engineered board for painted panelling and cabinetry cores.", "#DECFAF", "Paint, Veneer, Laminate", 15],
      ["WPC (Wood Plastic Composite)", "wpc", "Weatherproof composite for outdoor ceilings, cladding and pergolas.", "#8A7256", "Brushed, Grooved, Solid", 34],
      ["Natural Veneers", "natural-veneers", "Book-matched natural veneer sheets — walnut, oak, teak, ash and more.", "#B4906B", "Matte PU, Gloss PU", 22],
    ];
    for (let i = 0; i < mats.length; i++) {
      const [name, slug, desc, hex, finishes, price] = mats[i];
      await prisma.material.create({
        data: { name, slug, desc, pricePerSqft: price, sortOrder: i,
          image: `https://images.unsplash.com/photo-1416339306562-f3d12fefd36f?auto=format&fit=crop&w=900&h=700&q=80&sat=${i % 3 === 0 ? 60 : 100}&hue=${i * 12}deg`,
          finishes: JSON.stringify(finishes.split(",").map(f => f.trim())),
          properties: JSON.stringify({
            density: ["600–700 kg/m³", "640–680 kg/m³", "700–750 kg/m³", "650–670 kg/m³", "600–800 kg/m³", "560 kg/m³", "600–700 kg/m³", "800–1000 kg/m³", "600–800 kg/m³", "n/a (composite)", "n/a (sheet)"][i],
            hardness: ["High", "High", "High", "Medium-High", "High", "Medium", "n/a", "n/a", "n/a", "High", "n/a"][i],
            warranty: "10-year structural warranty on all solid-wood commissions",
          }),
        },
      });
    }
  }

  if (await prisma.coupon.count() === 0) {
    await prisma.coupon.createMany({
      data: [
        { code: "WELCOME10", type: "percent", value: 10, minOrder: 1000, maxDiscount: 2000, firstOrderOnly: true, active: true },
        { code: "CRAFT5", type: "fixed", value: 500, minOrder: 5000, active: true },
      ],
    });
  }

  if (await prisma.announcement.count() === 0) {
    await prisma.announcement.createMany({
      data: [
        { text: "Complimentary design consultation across the UAE", ctaText: "Book now", ctaHref: "/contact", sortOrder: 0 },
        { text: "The Dubai Season of Craft — up to 30% off signature collections", ctaText: "Shop", ctaHref: "/shop", countdown: true, endsAt: new Date(Date.now() + 21 * 864e5), sortOrder: 1 },
      ],
    });
  }

  console.log("Seed extras ✔");
}

// Phase: regional business configuration + Meta campaign scenarios
async function seedRegional() {

  if (await prisma.region.count() === 0) {
    await prisma.region.createMany({
      data: [
        { code: "uae", name: "United Arab Emirates", currency: "AED", exchangeRate: 1, vatPercent: 5, whatsapp: "+966501967501", phone: "+966501967501", email: "uae@inspireinteriors.ae", languages: JSON.stringify(["en", "ar"]), rtlSupport: true, sortOrder: 0 },
        { code: "pk", name: "Pakistan", currency: "PKR", exchangeRate: 75.8, vatPercent: 0, whatsapp: "+966501967501", phone: "+966501967501", email: "pk@inspireinteriors.ae", languages: JSON.stringify(["en", "ur"]), rtlSupport: false, sortOrder: 1 },
        { code: "sa", name: "Saudi Arabia", currency: "SAR", exchangeRate: 1.02, vatPercent: 15, whatsapp: "+966501967501", phone: "+966501967501", languages: JSON.stringify(["en", "ar"]), rtlSupport: true, sortOrder: 2 },
        { code: "qa", name: "Qatar", currency: "QAR", exchangeRate: 0.99, vatPercent: 0, whatsapp: "", languages: JSON.stringify(["en", "ar"]), rtlSupport: true, sortOrder: 3 },
        { code: "om", name: "Oman", currency: "OMR", exchangeRate: 0.105, vatPercent: 5, whatsapp: "", languages: JSON.stringify(["en", "ar"]), rtlSupport: true, sortOrder: 4 },
        { code: "bh", name: "Bahrain", currency: "BHD", exchangeRate: 0.103, vatPercent: 10, whatsapp: "", languages: JSON.stringify(["en", "ar"]), rtlSupport: true, sortOrder: 5 },
        { code: "kw", name: "Kuwait", currency: "KWD", exchangeRate: 0.082, vatPercent: 0, whatsapp: "", languages: JSON.stringify(["en", "ar"]), rtlSupport: true, sortOrder: 6 },
        { code: "uk", name: "United Kingdom", currency: "GBP", exchangeRate: 0.21, vatPercent: 20, whatsapp: "", languages: JSON.stringify(["en"]), rtlSupport: false, sortOrder: 7 },
        { code: "intl", name: "International", currency: "USD", exchangeRate: 0.272, vatPercent: 0, whatsapp: "", languages: JSON.stringify(["en"]), rtlSupport: false, sortOrder: 8 },
      ],
    });
  }

  if (await prisma.deliveryZone.count() === 0) {
    const zones = [];
    const uae = [["Dubai", 350, 7], ["Abu Dhabi", 450, 9], ["Sharjah", 350, 7], ["Ajman", 400, 8], ["Ras Al Khaimah", 500, 10], ["Fujairah", 500, 10], ["Umm Al Quwain", 400, 8]];
    for (const [city, charge, eta] of uae) zones.push({ regionCode: "uae", city, charge, etaDays: eta });
    const pk = [["Lahore", 15000, 14], ["Karachi", 18000, 16], ["Islamabad", 16000, 14], ["Rawalpindi", 16000, 14], ["Faisalabad", 17000, 15], ["Multan", 18000, 16]];
    for (const [city, charge, eta] of pk) zones.push({ regionCode: "pk", city, charge, etaDays: eta, active: false });
    zones.push({ regionCode: "intl", city: "International (quote-based)", charge: 0, etaDays: 30, active: false });
    await prisma.deliveryZone.createMany({ data: zones });
  }

  if (await prisma.landingPage.count() === 0) {
    const hero = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&h=1000&q=80";
    const pkHero = "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&h=1000&q=80";
    const intlHero = "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&h=1000&q=80";
    await prisma.landingPage.createMany({
      data: [
        { slug: "uae", regionCode: "uae", title: "Bespoke Woodwork for the UAE's Finest Homes", subtitle: "Doors, kitchens, wardrobes and full interiors — handcrafted in Dubai, delivered across all seven emirates.", heroImage: hero, seoTitle: "Luxury Custom Doors & Interiors in the UAE | Inspire Interiors", seoDesc: "Handcrafted doors, modular kitchens and bespoke furniture, made in Dubai and installed across the UAE. Free design consultation.", body: JSON.stringify({ regions: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"] }) },
        { slug: "uae/dubai", regionCode: "uae", title: "Dubai: Where Craft Meets Ambition", subtitle: "Signature doors and interiors for Dubai's villas and penthouses — from Emirates Hills to Palm Jumeirah.", heroImage: hero, seoTitle: "Custom Doors & Luxury Interiors in Dubai | Inspire Interiors", seoDesc: "Bespoke entrance doors, modular kitchens and villa interiors handcrafted in our Dubai atelier. White-glove delivery across the city.", body: JSON.stringify({ city: "Dubai", delivery: "3–7 days across Dubai, AED 350 white-glove delivery" }) },
        { slug: "uae/abu-dhabi", regionCode: "uae", title: "Abu Dhabi: Heritage Woodwork, Modern Precision", subtitle: "Majlis restorations, Saadiyat villas and Al Bateen craftsmanship.", heroImage: hero, seoTitle: "Custom Woodwork & Interiors in Abu Dhabi | Inspire Interiors", seoDesc: "Heritage-inspired doors, majlis woodwork and modern interiors for Abu Dhabi homes. 9-day white-glove delivery.", body: JSON.stringify({ city: "Abu Dhabi", delivery: "7–9 days across Abu Dhabi, AED 450 white-glove delivery" }) },
        { slug: "uae/sharjah", regionCode: "uae", title: "Sharjah: Craftsmanship for the Cultural Capital", subtitle: "Doors and interiors that honour Sharjah's architectural heritage.", heroImage: hero, seoTitle: "Custom Doors & Interiors in Sharjah | Inspire Interiors", seoDesc: "Bespoke wooden doors, panelling and furniture for Sharjah homes. Crafted in Dubai, delivered in 7 days.", body: JSON.stringify({ city: "Sharjah", delivery: "5–7 days across Sharjah, AED 350 white-glove delivery" }) },
        { slug: "pakistan", regionCode: "pk", title: "Pakistan: World-Class Woodwork, Delivered Home", subtitle: "The same atelier behind the UAE's finest villas — now shipping to Lahore, Karachi and Islamabad.", heroImage: pkHero, seoTitle: "Luxury Custom Doors & Furniture in Pakistan | Inspire Interiors", seoDesc: "Bespoke doors, kitchens and furniture crafted to UAE luxury standards, delivered across Pakistan. Prices in PKR.", body: JSON.stringify({ regions: ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan"], note: "Quotation-based orders while we establish local delivery" }) },
        { slug: "international", regionCode: "intl", title: "Worldwide Bespoke Commissions", subtitle: "From London townhouses to Doha palaces — we ship craftsmanship worldwide.", heroImage: intlHero, seoTitle: "International Bespoke Interiors | Inspire Interiors", seoDesc: "Custom doors, furniture and full interiors shipped worldwide. Quotation-based orders with white-glove logistics.", body: JSON.stringify({ regions: ["Saudi Arabia", "Qatar", "Oman", "Bahrain", "Kuwait", "United Kingdom"], note: "All international orders are quotation-based" }) },
      ],
    });
  }

  if (await prisma.campaignScenario.count() === 0) {
    await prisma.campaignScenario.createMany({
      data: [
        { key: "dubai_doors", title: "Dubai Luxury Doors", objective: "lead_generation", regionCode: "uae", cities: JSON.stringify(["Dubai"]), ctaLabel: "Get a Custom Quote", destination: "/uae/dubai", playbook: JSON.stringify({ creative: ["Premium entrance door video", "Luxury villa interior", "Wood grain close-ups", "Craftsmanship demonstration"], placement: "reels", note: "Launch from the Meta Marketing module after owner authorization" }), sortOrder: 0 },
        { key: "uae_kitchen", title: "UAE Custom Kitchen", objective: "lead_generation", regionCode: "uae", cities: JSON.stringify(["Abu Dhabi", "Dubai", "Sharjah"]), ctaLabel: "Request a Kitchen Consultation", destination: "/uae", playbook: JSON.stringify({ creative: ["Modern modular kitchens", "Cabinet finishing", "Before/after transformations", "Material showcase"] }), sortOrder: 1 },
        { key: "ig_reels_brand", title: "Instagram Reels Brand", objective: "awareness", regionCode: "uae", cities: JSON.stringify(["Dubai", "Abu Dhabi", "Sharjah"]), ctaLabel: "Explore Our Collections", destination: "/shop", playbook: JSON.stringify({ sequence: ["Attention-grabbing luxury interior opening", "Detailed wooden material shot", "Craftsmanship footage", "Completed project reveal", "Branding and CTA"], format: "9:16" }), sortOrder: 2 },
        { key: "whatsapp_leads", title: "WhatsApp Lead Generation", objective: "whatsapp", regionCode: "uae", cities: JSON.stringify(["Dubai", "Abu Dhabi", "Sharjah", "Ajman"]), ctaLabel: "Discuss Your Project on WhatsApp", destination: "/contact", playbook: JSON.stringify({ creative: ["Custom furniture showcases", "Door showcases"], note: "Inquiries flow into the Admin CRM as attributed leads" }), sortOrder: 3 },
        { key: "retargeting", title: "Product Retargeting", objective: "retargeting", regionCode: "uae", cities: JSON.stringify(["Dubai", "Abu Dhabi"]), ctaLabel: "Complete Your Order", destination: "/cart", playbook: JSON.stringify({ audience: "Viewed products / added to cart / started checkout / requested quotation", note: "Requires Meta Pixel + consent, subject to platform eligibility" }), sortOrder: 4 },
      ],
    });
  }

  if (await prisma.metaConnection.count() === 0) {
    await prisma.metaConnection.create({ data: { label: "Meta Business (owner account)", status: "not_configured" } });
  }
  console.log("Seed regional ✔");
}
async function runSeed() {
  if (process.env.ALLOW_DESTRUCTIVE_SEED !== "true") {
    throw new Error("Seed is disabled unless ALLOW_DESTRUCTIVE_SEED=true is explicitly set; the database was not changed.");
  }
  const initialAdminPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!initialAdminPassword || initialAdminPassword.length < 12) {
    throw new Error("Set ADMIN_INITIAL_PASSWORD to a 12+ character password before running the seed; the database was not changed.");
  }
  await main(initialAdminPassword);
  await seedRegional();
}

runSeed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
