const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  console.log(JSON.stringify({
    regions: await p.region.count(),
    zones: await p.deliveryZone.count(),
    landing: await p.landingPage.count(),
    scenarios: await p.campaignScenario.count(),
    metaConn: await p.metaConnection.count(),
    products: await p.product.count(),
    admins: await p.adminUser.count(),
  }));
  await p.$disconnect();
})();
