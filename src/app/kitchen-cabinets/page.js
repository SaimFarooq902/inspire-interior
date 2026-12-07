import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { safeDbRead } from "@/lib/safeDbRead";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Custom Kitchen Cabinets & Architectural Joinery — INSPIRE INTERIORS",
  description: "Bespoke modern and classic luxury kitchens, solid wood fronts, Blum servo-drive hardware, and quartz waterfall island cabinetry.",
};

export default async function KitchenCabinetsPage() {
  const products = await safeDbRead(() => prisma.product.findMany({
    where: {
      active: true,
      category: { contains: "kitchen" },
    },
  }), []);

  return (
    <div className="catalog-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <p className="eyebrow text-gold mb-2">Architectural Millwork</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              Custom Luxury <em className="gold-text not-italic">Kitchen Cabinets</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Designed around how you cook, gather, and live. Built with moisture-resistant marine-grade carcases, German Blum soft-close mechanics, fluted natural wood island wraps, and Italian polyurethane finishes.
            </p>
          </div>
          <div className="catalog-page__actions flex gap-3">
            <Link href="/calculator" className="btn btn-gold text-xs">
              Kitchen Price Estimator →
            </Link>
            <Link href="/book-measurement" className="btn btn-outline text-xs">
              Book Kitchen Survey
            </Link>
          </div>
        </div>

        {/* Highlight Banner */}
        <div className="glass-strong rounded-3xl p-8 mb-14 border border-[#C5A059]/30 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="eyebrow text-gold mb-2">Turnkey Cabinetry Solutions</p>
            <h2 className="font-serif text-3xl text-cream mb-3">Kitchens Engineered for Gulf Climates</h2>
            <p className="text-xs text-cream/70 leading-relaxed mb-6">
              Our carcass cores use 18mm high-density BWR marine plywood sealed on all 6 edges with PUR hot-melt edgebanding. Zero swelling from humidity, spills, or steam.
            </p>
            <ul className="space-y-2 text-xs text-cream/80 mb-6">
              <li className="flex items-center gap-2">
                <span className="text-gold">✓</span> Blum Legrabox drawer runners with 70kg payload
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gold">✓</span> Concealed LED under-cabinet architectural channel lighting
              </li>
              <li className="flex items-center gap-2">
                <span className="text-gold">✓</span> Matching solid wood cutlery organizers and pull-out pantries
              </li>
            </ul>
            <Link href="/boq" className="btn btn-gold text-xs">
              Add Kitchen to BoQ Schedule
            </Link>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/products/milano-matte-kitchen.jpg"
              alt="Milano Matte Kitchen"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Existing Products in Kitchens */}
        {products.length > 0 && (
          <div>
            <p className="eyebrow text-gold mb-4">Featured Kitchen Concepts</p>
            <ProductGrid products={products} tag="Kitchen" />
          </div>
        )}
      </div>
    </div>
  );
}
