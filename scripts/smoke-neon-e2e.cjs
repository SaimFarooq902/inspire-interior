require("@next/env").loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL?.startsWith("postgres")) {
  console.error("DATABASE_URL must point to Neon PostgreSQL before running this smoke check.");
  process.exit(1);
}

const { randomUUID } = require("node:crypto");
const { PrismaClient } = require("@prisma/client-postgres");
const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DIRECT_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
const baseUrl = process.argv[2] || "http://127.0.0.1:3100";
const testEmail = `neon-e2e-${randomUUID()}@example.invalid`;

async function expectStatus(response, status, label) {
  if (response.status !== status) throw new Error(`${label}: expected HTTP ${status}, received ${response.status}`);
}

async function main() {
  const home = await fetch(baseUrl);
  await expectStatus(home, 200, "Home page");
  console.log("Home page: HTTP 200");

  const regionResponse = await fetch(`${baseUrl}/api/region`);
  await expectStatus(regionResponse, 200, "Region API");
  const regionPayload = await regionResponse.json();
  if (!regionPayload.region || regionPayload.regions.length === 0) throw new Error("Region API returned no database-backed regions");
  console.log(`Region API: HTTP 200, ${regionPayload.regions.length} regions`);

  const searchResponse = await fetch(`${baseUrl}/api/search?q=door`);
  await expectStatus(searchResponse, 200, "Product search API");
  const searchPayload = await searchResponse.json();
  if (!Array.isArray(searchPayload.results) || searchPayload.results.length === 0) throw new Error("Product search returned no matching products");
  console.log(`Product search API: HTTP 200, ${searchPayload.results.length} products`);

  const fakeCookie = `inspire_admin=${"f".repeat(64)}`;
  const adminStats = await fetch(`${baseUrl}/api/admin/stats`, { headers: { cookie: fakeCookie } });
  await expectStatus(adminStats, 401, "Admin session lookup");
  console.log("Admin session lookup: Neon query completed; invalid session rejected with HTTP 401");

  const authResponse = await fetch(`${baseUrl}/api/admin/auth`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "__neon_e2e_invalid__", password: randomUUID() }),
  });
  await expectStatus(authResponse, 401, "Admin credential lookup");
  console.log("Admin credential lookup: Neon query completed; invalid test credential rejected with HTTP 401");

  const leadResponse = await fetch(`${baseUrl}/api/lead`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Neon E2E smoke test", email: testEmail, message: "Temporary database connectivity check", source: "automated-smoke-test" }),
  });
  await expectStatus(leadResponse, 200, "Lead create API");
  const leadPayload = await leadResponse.json();
  if (!leadPayload.ok || !leadPayload.leadId) throw new Error("Lead API did not return a created record ID");

  const savedLead = await prisma.lead.findUnique({ where: { id: leadPayload.leadId }, select: { id: true, email: true } });
  if (!savedLead || savedLead.email !== testEmail) throw new Error("Created lead was not readable from Neon PostgreSQL");
  console.log("Lead API: HTTP 200, temporary record read back from Neon");
}

main()
  .catch((error) => {
    console.error(error.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      const cleaned = await prisma.lead.deleteMany({ where: { email: testEmail } });
      console.log(`Temporary lead cleanup: ${cleaned.count} record(s) removed`);
    } finally {
      await prisma.$disconnect();
    }
  });
