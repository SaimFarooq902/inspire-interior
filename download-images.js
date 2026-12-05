// Download all product images (main + portrait variant) into public/products/
const { PrismaClient } = require("@prisma/client");
const https = require("https");
const fs = require("fs");
const path = require("path");

const p = new PrismaClient();
const OUT = path.join(__dirname, "public", "products");
fs.mkdirSync(OUT, { recursive: true });

function download(url, file) {
  return new Promise((resolve) => {
    const done = (ok) => resolve(ok);
    try {
      const req = https.get(url, { timeout: 30000 }, (res) => {
        if (res.statusCode !== 200) { res.resume(); return done(false); }
        const ws = fs.createWriteStream(file);
        res.pipe(ws);
        ws.on("finish", () => ws.close(() => done(true)));
        ws.on("error", () => done(false));
      });
      req.on("timeout", () => { req.destroy(); done(false); });
      req.on("error", () => done(false));
    } catch { done(false); }
  });
}

(async () => {
  const products = await p.product.findMany({ select: { id: true, slug: true, image: true, gallery: true } });
  let ok = 0, fail = 0;
  for (const pr of products) {
    const base = pr.image.split("?")[0];
    const main = path.join(OUT, pr.slug + ".jpg");
    const portrait = path.join(OUT, pr.slug + "-tall.jpg");
    const r1 = fs.existsSync(main) ? true : await download(base + "?auto=format&fit=crop&w=1200&h=900&q=80", main);
    const r2 = fs.existsSync(portrait) ? true : await download(base + "?auto=format&fit=crop&w=900&h=1200&q=80", portrait);
    if (r1 && r2 && fs.statSync(main).size > 10000 && fs.statSync(portrait).size > 10000) { ok++; console.log("OK  " + pr.slug); }
    else { fail++; console.log("FAIL " + pr.slug + " main=" + r1 + " tall=" + r2); }
  }
  console.log("DONE ok=" + ok + " fail=" + fail);
  await p.$disconnect();
})();
