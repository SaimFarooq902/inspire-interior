const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

(async () => {
  const products = await p.product.count();
  const first = await p.product.findMany({ select: { id: true, name: true }, take: 6 });
  const admins = await p.adminUser.findMany({ select: { username: true, password: true } });
  const customers = await p.customer.count();
  const buyer = await p.customer.findUnique({ where: { email: "buyer@test.ae" } });
  const coupons = await p.coupon.findMany({ select: { code: true, type: true, value: true, active: true } });

  console.log("products:", products);
  console.log("first product ids:", first.map((x) => x.id + ":" + x.name).join(" | "));
  console.log("admins:", admins.map((a) => a.username + " (" + a.password.slice(0, 12) + ")").join(", "));
  console.log("customers:", customers);
  console.log("buyer@test.ae exists:", !!buyer);
  console.log("coupons:", coupons.map((c) => c.code + "/" + c.type + "/" + c.value + "/" + c.active).join(", "));

  await p.$disconnect();
})().catch(async (e) => {
  console.error("INSPECT ERROR:", e.message);
  await p.$disconnect();
  process.exit(1);
});
