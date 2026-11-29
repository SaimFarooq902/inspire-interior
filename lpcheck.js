const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  try {
    const page = await p.landingPage.findUnique({ where: { slug: "uae" } });
    console.log("found:", !!page, page && page.title);
  } catch (e) {
    console.log("ERROR:", e.message);
  }
  await p.$disconnect();
})();
