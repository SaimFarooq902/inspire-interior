import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { safeDbRead } from "@/lib/safeDbRead";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Architectural Wood Doors & Portals — INSPIRE INTERIORS",
  description: "Bespoke solid wood entrance doors, carved heritage portals, frameless acoustic interior doors, and modern pivot entry systems.",
};

export default async function DoorsCatalogPage({ searchParams }) {
  const { type, wood } = searchParams;
  let products = await safeDbRead(() => prisma.product.findMany({
    where: {
      active: true,
      category: { contains: "door" },
    },
  }), []);

  // If specific category is requested or fallback to all active doors
  if (products.length === 0) {
    products = await safeDbRead(() => prisma.product.findMany({
      where: { active: true },
      take: 8,
    }), []);
  }

  return (
    <div className="catalog-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <p className="eyebrow text-gold mb-2">Signature Joinery</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              Architectural <em className="gold-text not-italic">Doors &amp; Portals</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Main entrance portals engineered with solid timber cores, concealed 3D pivot hinges, weather-proof German drop seals, and Italian polyurethane multi-layer finishes.
            </p>
          </div>
          <div className="catalog-page__actions flex gap-3">
            <Link href="/calculator" className="btn btn-gold text-xs">
              Live Custom Door Calculator →
            </Link>
            <Link href="/visualizer" className="btn btn-outline text-xs">
              3D Door Visualizer
            </Link>
          </div>
        </div>

        {/* Categories Strip */}
        <div className="flex gap-2 flex-wrap mb-10 text-xs">
          {[
            ["all", "All Doors", "/doors"],
            ["entrance", "Main Entrance Doors", "/doors?type=entrance"],
            ["interior", "Interior Room Doors", "/doors?type=interior"],
            ["carved", "Carved Heritage Portals", "/doors?type=carved"],
            ["pivot", "Concealed Pivot Portals", "/doors?type=pivot"],
          ].map(([id, label, href]) => (
            <Link
              key={id}
              href={href}
              className={`glass rounded-full px-4 py-2 transition-all ${(!type && id === "all") || type === id
                  ? "border-gold text-gold font-medium bg-white/10"
                  : "hover:border-white/40 text-cream/80"
                }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <ProductGrid products={products} tag="Architectural" />

        {/* Technical Callout */}
        <div className="mt-16 glass-strong rounded-3xl p-8 border border-white/10 grid md:grid-cols-3 gap-6 text-xs text-cream/75">
          <div>
            <p className="font-serif text-lg text-cream mb-1">Heavy-Duty German Hardware</p>
            <p className="text-cream/50 leading-relaxed">Simonswerk Tectus 3D concealed hinges carrying up to 300kg with zero visible screws or pins.</p>
          </div>
          <div>
            <p className="font-serif text-lg text-cream mb-1">Acoustic &amp; Drop Seals</p>
            <p className="text-cream/50 leading-relaxed">Automatic Athmer bottom drop seals actuate upon door closure for 38dB to 44dB noise dampening.</p>
          </div>
          <div>
            <p className="font-serif text-lg text-cream mb-1">Multi-Point Locking</p>
            <p className="text-cream/50 leading-relaxed">Solid brass 3-point deadbolts with optional biometric keyless facial recognition integration.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
