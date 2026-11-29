import "./globals.css";
import "./premium.css";
import "./responsive-fix.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { StoreProvider } from "@/components/StoreProvider";
import { CartDrawer, SearchOverlay, Toasts } from "@/components/Overlays";
import ScrollReveal from "@/components/ScrollReveal";
import PopupCampaign from "@/components/PopupCampaign";
import AnnouncementBar from "@/components/AnnouncementBar";
import WhatsAppButton from "@/components/WhatsAppButton";
import MetaPixel from "@/components/MetaPixel";
import PixelConsent from "@/components/PixelConsent";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "INSPIRE INTERIORS — Architectural Woodwork & Bespoke Living",
  description: "Bespoke doors, kitchens, wardrobes, media walls and wall paneling. Handcrafted architectural millwork across Pakistan, Saudi Arabia, the UAE, and worldwide.",
  icons: {
    icon: "/favicon.svg",
    apple: "/brand-monogram.svg",
  },
};

export default async function RootLayout({ children }) {
  let announcements = [];
  let phone = "";
  let pixelId = "";
  try {
    announcements = await prisma.announcement.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
    const rows = await prisma.siteContent.findMany({ where: { key: "phone" } });
    phone = rows[0]?.value || "";
    const conn = await prisma.metaConnection.findFirst();
    pixelId = conn?.pixelId || process.env.META_PIXEL_ID || "";
  } catch { }
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body>
        <StoreProvider>
          <AnnouncementBar announcements={announcements} />
          <Header />
          <ScrollReveal />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <Toasts />
          <PopupCampaign />
          <WhatsAppButton phone={phone} />
          <PixelConsent />
          <MetaPixel pixelId={pixelId} />
        </StoreProvider>
      </body>
    </html>
  );
}
