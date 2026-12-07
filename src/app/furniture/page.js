import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { safeDbRead } from "@/lib/safeDbRead";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Custom Solid Wood Furniture — INSPIRE INTERIORS",
  description: "Bespoke solid timber dining tables, executive desks, lounge consoles, and heirloom architectural millwork handcrafted by master joiners.",
};

export default async function CustomFurniturePage() {
  const products = await safeDbRead(() => prisma.product.findMany({
    where: {
      active: true,
      category: { in: ["furniture", "wardrobes"] },
    },
  }), []);

  return (
    <div className="catalog-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <p className="eyebrow text-gold mb-2">Heirloom Craftsmanship</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              Bespoke Architectural <em className="gold-text not-italic">Furniture</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Every table, desk, and credenza is commissioned to exact architectural scale, showcasing live-edge solid walnut, solid brass mortise inlays, and silky hand-rubbed Danish oils.
            </p>
          </div>
          <div className="catalog-page__actions flex gap-3">
            <Link href="/calculator" className="btn btn-gold text-xs">
              Live Customizer &amp; Pricing →
            </Link>
            <Link href="/book-measurement" className="btn btn-outline text-xs">
              Commission Bespoke Piece
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        <ProductGrid products={products} tag="Bespoke" />

        {/* Custom Commission Prompt */}
        <div className="mt-16 glass-strong rounded-3xl p-8 border border-white/10 text-center max-w-3xl mx-auto">
          <p className="eyebrow text-gold mb-2">Architectural Custom Orders</p>
          <h2 className="font-serif text-3xl text-cream mb-3">Have an Architect Drawing or Reference?</h2>
          <p className="text-xs text-cream/70 max-w-xl mx-auto mb-6">
            Upload your CAD drawing, 3D render, or moodboard sketch. Our engineering team calculates exact timber volumes, joinery stress analysis, and delivers a fully priced proposal within 24 hours.
          </p>
          <div className="catalog-page__actions flex justify-center gap-4">
            <Link href="/contact" className="btn btn-gold text-xs">
              Submit Drawing to Atelier
            </Link>
            <Link href="/boq" className="btn btn-outline text-xs">
              View Project Schedule
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
