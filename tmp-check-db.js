const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const r = await p.product.findMany({ select: { slug: true, image: true, gallery: true } });
  r.forEach((x) => console.log(x.slug + " | " + x.image + " | " + x.gallery));
  const b = await p.banner.findMany({ select: { id: true, image: true } });
  b.forEach((x) => console.log("BANNER " + x.id + " | " + x.image));
  const c = await p.category.findMany({ select: { slug: true, image: true } });
  c.forEach((x) => console.log("CAT " + x.slug + " | " + x.image));
  const pr = await p.project.findMany({ select: { title: true, image: true, beforeImg: true, afterImg: true } });
  pr.forEach((x) => console.log("PROJ " + x.title + " | " + x.image + " | " + x.beforeImg + " | " + x.afterImg));
  await p.$disconnect();
})();
