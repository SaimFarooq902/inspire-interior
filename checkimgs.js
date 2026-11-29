const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const rows = await p.product.findMany({ select: { name: true, image: true } });
  for (const r of rows) console.log(r.name, "|", r.image);
  const proj = await p.project.findMany({ select: { title: true, image: true, beforeImg: true, afterImg: true } });
  for (const r of proj) console.log("PROJ", r.title, "|", r.image);
  const b = await p.banner.findMany({ select: { title: true, image: true } });
  for (const r of b) console.log("BAN", r.title, "|", r.image);
  await p.$disconnect();
})();
