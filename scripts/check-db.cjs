const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const tables = ["product", "category", "banner", "project", "socialPost", "siteContent", "material", "landingPage"];
  for (const t of tables) {
    try {
      const rows = await p[t].findMany();
      console.log("=== " + t + " (" + rows.length + ") ===");
      rows.forEach(r => {
        const img = r.image || r.heroImage || r.value || "";
        console.log((r.name || r.title || r.key || r.slug || r.platform) + " => " + img);
      });
    } catch (e) { console.log(t + " error: " + e.message); }
  }
  await p.$disconnect();
})();
