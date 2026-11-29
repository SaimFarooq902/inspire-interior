const { PrismaClient } = require('@prisma/client');
const https = require('https');
const fs = require('fs');
const path = require('path');
const x = new PrismaClient();

const urlKey = (u) => {
  const id = u.split('/photo-')[1].split('?')[0];
  return 'site/' + id + '.jpg';
};

async function dl(u, dest) {
  if (fs.existsSync(path.join('public', dest))) return dest;
  await new Promise((res, rej) => {
    const f = fs.createWriteStream(path.join('public', dest));
    https.get(u, (r) => {
      if (r.statusCode >= 300 && r.headers.location) {
        f.close(); fs.unlinkSync(path.join('public', dest));
        return dl(r.headers.location, dest).then(res, rej);
      }
      if (r.statusCode !== 200) { f.close(); return rej(new Error(u + ' -> ' + r.statusCode)); }
      r.pipe(f); f.on('finish', () => f.close(res));
    }).on('error', rej);
  });
  return dest;
}

(async () => {
  const map = new Map(); // url -> local path
  const targets = [];
  const push = (u) => { if (u && u.startsWith('http') && !map.has(u)) { map.set(u, urlKey(u)); targets.push(u); } };

  const banners = await x.banner.findMany();
  const cats = await x.category.findMany();
  const projects = await x.project.findMany();
  const content = await x.siteContent.findMany();

  banners.forEach(b => { push(b.image); push(b.video); });
  cats.forEach(b => push(b.image));
  projects.forEach(b => { push(b.image); push(b.beforeImg); push(b.afterImg); });
  content.forEach(c => { if ((c.key.endsWith('_image') || c.key.endsWith('_img')) && c.value.startsWith('http')) push(c.value); });

  fs.mkdirSync(path.join('public', 'site'), { recursive: true });
  for (const u of targets) {
    const dest = map.get(u);
    try { await dl(u, dest); console.log('OK  ', dest, '<-', u.slice(0, 60)); }
    catch (e) { console.log('FAIL', u.slice(0, 60), e.message); }
  }

  const upd = (url) => map.has(url) ? ('/' + map.get(url)) : url;
  for (const b of banners) {
    const d = {}; if (map.has(b.image)) d.image = upd(b.image); if (map.has(b.video)) d.video = upd(b.video);
    if (Object.keys(d).length) await x.banner.update({ where: { id: b.id }, data: d });
  }
  for (const c of cats) if (map.has(c.image)) await x.category.update({ where: { id: c.id }, data: { image: upd(c.image) } });
  for (const p of projects) {
    const d = {};['image', 'beforeImg', 'afterImg'].forEach(k => { if (map.has(p[k])) d[k] = upd(p[k]); });
    if (Object.keys(d).length) await x.project.update({ where: { id: p.id }, data: d });
  }
  for (const c of content) {
    if ((c.key.endsWith('_image') || c.key.endsWith('_img')) && map.has(c.value))
      await x.siteContent.update({ where: { key: c.key }, data: { value: upd(c.value) } });
  }
  console.log('DB updated.');
})().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
