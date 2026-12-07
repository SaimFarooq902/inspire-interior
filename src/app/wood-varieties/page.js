import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { WOOD_SPECIES } from "@/lib/pricingEngine";
import { safeDbRead } from "@/lib/safeDbRead";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wood Varieties & Timber Library — INSPIRE INTERIORS",
  description: "Explore our verified natural hardwood library: Burma teak, American walnut, European white oak, Himalayan deodar cedar, mahogany, and acoustic composite cores.",
};

export default async function WoodVarietiesPage() {
  const dbMaterials = await safeDbRead(() => prisma.material.findMany({
    where: { available: true },
    orderBy: { sortOrder: "asc" },
  }), []);

  return (
    <div className="wood-varieties-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold mb-2">Sustainable Kiln-Dried Timber</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              Wood Varieties &amp; <em className="gold-text not-italic">Material Library</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Every log is individually selected from certified sustained harvests, air-seasoned, and kiln-dried to 8–10% moisture content to prevent seasonal movement across arid gulf and regional microclimates.
            </p>
          </div>
          <div className="wood-varieties-page__actions flex flex-wrap gap-3">
            <Link href="/calculator" className="btn btn-gold text-xs">
              Calculate Timber Price →
            </Link>
            <Link href="/visualizer" className="btn btn-outline text-xs">
              3D Grain Visualizer
            </Link>
          </div>
        </div>

        {/* Timber Species Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {WOOD_SPECIES.map((wood) => (
            <div
              key={wood.id}
              className="wood-varieties-page__card glass rounded-3xl p-6 border border-white/10 hover:border-gold/40 transition-all card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] tracking-[.25em] uppercase text-gold/80 px-2.5 py-1 rounded-full bg-gold/10 border border-gold/20">
                    {wood.origin}
                  </span>
                  <span className="font-mono text-xs text-cream/60">
                    AED {wood.rateSqft}/sqft base
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-cream mb-2">{wood.name}</h3>

                <div className="space-y-1.5 text-xs text-cream/65 mb-6">
                  <p className="flex justify-between border-b border-white/5 py-1">
                    <span>Grain Density:</span>
                    <span className="text-cream font-medium">{wood.density}</span>
                  </p>
                  <p className="flex justify-between border-b border-white/5 py-1">
                    <span>Moisture Content:</span>
                    <span className="text-gold font-mono">{wood.moisture}</span>
                  </p>
                  <p className="flex justify-between border-b border-white/5 py-1">
                    <span>Recommended Use:</span>
                    <span className="text-cream">Entrance, Living &amp; Interior</span>
                  </p>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Link
                  href={`/calculator?wood=${wood.id}`}
                  className="btn btn-outline flex-1 !py-2 !text-[10px] text-center"
                >
                  Price This Timber
                </Link>
                <Link
                  href="/book-measurement"
                  className="btn btn-gold !py-2 !px-3 !text-[10px] text-center"
                >
                  Order Sample
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Existing Database Materials Compatibility Section */}
        {dbMaterials.length > 0 && (
          <div className="pt-12 border-t border-white/10">
            <div className="mb-8">
              <p className="eyebrow text-gold mb-1">Standard Atelier Swatches</p>
              <h2 className="font-serif text-3xl text-cream">Production Board &amp; Composite Swatches</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {dbMaterials.map((m) => (
                <div key={m.id} className="glass rounded-2xl p-4 border border-white/5">
                  <p className="font-serif text-lg text-cream">{m.name}</p>
                  <p className="text-xs text-cream/60 mt-1">{m.desc || "Architectural specification panel"}</p>
                  <p className="text-xs text-gold font-mono mt-3">From AED {m.pricePerSqft} / sqft</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
