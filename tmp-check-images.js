const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

const missing = new Set();
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".next" || e.name === ".git") continue;
    const fp = path.join(dir, e.name);
    if (e.isDirectory()) walk(fp);
    else if (/\.(js|jsx|ts|tsx|css|md)$/.test(e.name)) {
      const src = fs.readFileSync(fp, "utf8");
      const re = /["'`](\/(?:site|products|hero|images|uploads)\/[^"'`\s)]+)["'`]/g;
      let m;
      while ((m = re.exec(src))) {
        const rel = m[1];
        if (!fs.existsSync(path.join("public", rel))) missing.add(rel + "  <- " + fp);
      }
    }
  }
}

(async () => {
  const rows = [];
  const prod = await p.product.findMany({ select: { slug: true, image: true, gallery: true } });
  prod.forEach((x) => { rows.push(x.image); try { JSON.parse(x.gallery || "[]").forEach((g) => rows.push(g)); } catch { } });
  const ban = await p.banner.findMany({ select: { image: true } });
  ban.forEach((x) => x.image && rows.push(x.image));
  const cat = await p.category.findMany({ select: { image: true } });
  cat.forEach((x) => x.image && rows.push(x.image));
  const proj = await p.project.findMany({ select: { image: true, beforeImg: true, afterImg: true } });
  proj.forEach((x) => [x.image, x.beforeImg, x.afterImg].forEach((i) => i && rows.push(i)));

  let checked = 0;
  for (const r of rows) {
    if (!r || !r.startsWith("/")) continue;
    checked++;
    if (!fs.existsSync(path.join("public", r.split("?")[0]))) missing.add("DB: " + r);
  }
  walk("src");
  console.log("DB image paths checked: " + checked);
  if (missing.size === 0) console.log("ALL IMAGE REFERENCES RESOLVE ✔");
  else { console.log("MISSING:");[...missing].forEach((m) => console.log("  " + m)); }
  await p.$disconnect();
})();
