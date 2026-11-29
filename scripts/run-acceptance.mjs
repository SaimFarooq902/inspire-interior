import http from "http";

const BASE_URL = "http://127.0.0.1:3000";

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const req = http.request(
      url,
      {
        method: options.method || "GET",
        headers: options.headers || {},
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      }
    );
    req.on("error", reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

async function runTests() {
  console.log("=== INSPIRE INTERIORS — END-TO-END ACCEPTANCE SUITE ===");

  const routes = [
    "/",
    "/calculator",
    "/visualizer",
    "/boq",
    "/doors",
    "/kitchen-cabinets",
    "/media-walls",
    "/furniture",
    "/wood-varieties",
    "/craftsmanship",
    "/book-measurement",
    "/faq",
    "/privacy",
    "/terms",
    "/shop",
    "/projects",
    "/story",
    "/track",
    "/contact",
    "/admin/login",
  ];

  let passed = 0;
  let failed = 0;

  for (const r of routes) {
    try {
      const res = await request(r);
      if (res.status === 200 || (r === "/admin" && res.status === 302)) {
        console.log(`[PASS] ${r} -> HTTP ${res.status}`);
        passed++;
      } else {
        console.error(`[FAIL] ${r} -> HTTP ${res.status}`);
        failed++;
      }
    } catch (e) {
      console.error(`[ERR] ${r} -> ${e.message}`);
      failed++;
    }
  }

  // Test API Routes
  console.log("\n--- Testing Critical API Contracts ---");

  // 1. Regions
  try {
    const regRes = await request("/api/region");
    const json = JSON.parse(regRes.body);
    if (json.regions && json.regions.length >= 4) {
      console.log(`[PASS] /api/region -> Found ${json.regions.length} active global markets`);
      passed++;
    } else {
      console.error("[FAIL] /api/region returned unexpected format");
      failed++;
    }
  } catch (e) {
    console.error("[ERR] /api/region:", e.message);
    failed++;
  }

  // 2. Lead persistence with attribution
  try {
    const leadPayload = JSON.stringify({
      kind: "consultation",
      name: "Acceptance Test Customer",
      email: "test.acceptance@inspire.ae",
      phone: "+971501234567",
      country: "United Arab Emirates",
      city: "Dubai",
      message: "Acceptance suite test message for architectural doors",
      utm: { utm_source: "google_ads", utm_campaign: "luxury_villas_dubai" },
    });
    const leadRes = await request("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: leadPayload,
    });
    const lJson = JSON.parse(leadRes.body);
    if (lJson.ok && lJson.leadId) {
      console.log(`[PASS] /api/lead -> Persisted lead #${lJson.leadId} with UTM attribution`);
      passed++;
    } else {
      console.error("[FAIL] /api/lead failed:", lJson);
      failed++;
    }
  } catch (e) {
    console.error("[ERR] /api/lead:", e.message);
    failed++;
  }

  // 3. Multi-room Quotation / BoQ submission
  try {
    const quotePayload = JSON.stringify({
      name: "Arch. Fahad Al-Saud",
      email: "fahad@designatelier.sa",
      phone: "+966501234567",
      productType: "Multi-Room BoQ (Riyadh Royal Villa)",
      estimate: 48500,
      qty: 6,
      items: [
        { label: "[Main Entrance] 100% Solid Burma Teak Pivot Door", price: 18500 },
        { label: "[Majlis] 4x Walnut Double Action Panel Doors", price: 22000 },
        { label: "[Kitchen] High-Gloss Lacquer Fronts with Blum Servo", price: 8000 },
      ],
      utm: { utm_source: "instagram", utm_campaign: "saudi_royal_villas" },
    });
    const qRes = await request("/api/quotation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: quotePayload,
    });
    const qJson = JSON.parse(qRes.body);
    if (qJson.ok && qJson.ref) {
      console.log(`[PASS] /api/quotation -> Generated formal BoQ quote ${qJson.ref}`);
      passed++;
    } else {
      console.error("[FAIL] /api/quotation failed:", qJson);
      failed++;
    }
  } catch (e) {
    console.error("[ERR] /api/quotation:", e.message);
    failed++;
  }

  // 4. Admin Export CSV
  try {
    const csvRes = await request("/api/admin/export?type=leads");
    if (csvRes.status === 200 && csvRes.headers["content-type"].includes("text/csv")) {
      console.log(`[PASS] /api/admin/export?type=leads -> Exported CSV (${csvRes.body.split("\n").length} rows)`);
      passed++;
    } else {
      console.error("[FAIL] /api/admin/export failed");
      failed++;
    }
  } catch (e) {
    console.error("[ERR] /api/admin/export:", e.message);
    failed++;
  }

  console.log(`\n========================================`);
  console.log(`ACCEPTANCE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`========================================\n`);

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
