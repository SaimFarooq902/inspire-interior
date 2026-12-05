export default async function run(page, ui) {
  const bad = [];
  page.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); });
  await page.goto(ui.url, { waitUntil: "networkidle" }).catch(() => { });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(3000);
  return bad.join("\n") || "no bad responses";
}
