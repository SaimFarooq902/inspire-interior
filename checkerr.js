const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  for (const m of ["siteSetting", "testimonial", "feedPost", "storyItem", "craftStep"]) {
    try {
      const rows = await p[m].findMany();
      console.log(m, rows.length);
      rows.slice(0, 3).forEach(r => console.log(" ", JSON.stringify(r).slice(0, 200)));
    } catch (e) { console.log(m, "ERR", e.message.slice(0, 100)); }
  }
  await p.$disconnect();
})();
