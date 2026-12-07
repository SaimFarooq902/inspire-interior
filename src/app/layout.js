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
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
  "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteOrigin),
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
  let maintenanceMode = false;
  const currentPath = headers().get("x-current-path") || "/";
  const isAdminRoute = currentPath.startsWith("/admin");
  if (!isAdminRoute) {
    try {
      announcements = await prisma.announcement.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
      const rows = await prisma.siteContent.findMany({ where: { key: "phone" } });
      phone = rows[0]?.value || "";
      const conn = await prisma.metaConnection.findFirst();
      pixelId = conn?.pixelId || process.env.META_PIXEL_ID || "";
      const maintenance = await prisma.siteContent.findUnique({ where: { key: "maintenanceMode" }, select: { value: true } });
      maintenanceMode = maintenance?.value === "true";
    } catch { }
  }
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body>
        <StoreProvider>
          {isAdminRoute ? children : maintenanceMode ? (
            <main className="min-h-screen bg-[#17110E] text-[#F7F3EE] flex items-center justify-center px-6 text-center">
              <section className="max-w-xl">
                <p className="text-xs tracking-[.25em] uppercase text-[#C5A059] mb-4">INSPIRE INTERIORS</p>
                <h1 className="font-serif text-4xl mb-4">We’ll be back shortly</h1>
                <p className="text-cream/65">Our website is temporarily undergoing scheduled maintenance. Please check back soon.</p>
              </section>
            </main>
          ) : (
            <>
              <AnnouncementBar announcements={announcements} />
              <Header announcements={announcements} />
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
              <AnalyticsTracker />
            </>
          )}
        </StoreProvider>
      </body>
    </html>
  );
}
