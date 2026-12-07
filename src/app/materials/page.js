import { prisma } from "@/lib/prisma";
import { safeDbRead } from "@/lib/safeDbRead";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Wood & Material Library — Inspire Interiors" };

const materialImages = {
  "burma-teak": "/products/palladio-walnut-main-door.jpg",
  "american-walnut": "/products/modena-sliding-wardrobe.jpg",
  "white-oak": "/products/firenze-dining-table.jpg",
  "ash-wood": "/products/veneto-walk-in-wardrobe.jpg",
  mahogany: "/products/andalusia-carved-entry-door.jpg",
  deodar: "/products/catania-executive-desk.jpg",
  "marine-ply": "/products/milano-matte-kitchen.jpg",
  hdf: "/products/verona-glass-display-unit.jpg",
  mdf: "/products/amalfi-interior-design-package.jpg",
  wpc: "/products/riviera-custom-villa-project.jpg",
  "natural-veneers": "/products/tivoli-island-kitchen.jpg",
};

function j(v) { try { return JSON.parse(v || "{}"); } catch { return {}; } }

export default async function MaterialsPage() {
  const materials = await safeDbRead(() => prisma.material.findMany({ orderBy: { sortOrder: "asc" } }), []);
  return (
    <div className="materials-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-14 max-w-2xl">
          <p className="eyebrow mb-3">The Material Library</p>
          <h1 className="display text-4xl md:text-6xl mb-4">Timber, verified &amp; <em className="gold-text not-italic">documented</em></h1>
          <p className="text-cream/60">Every species we work with is graded, kiln-dried and certified. Specifications below are verified; pricing per sq ft is configured by our workshop.</p>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {materials.map(m => {
            const props = j(m.properties);
            const finishes = j(m.finishes);
            return (
              <article key={m.id} className="glass rounded-3xl overflow-hidden card-hover">
                <div className="aspect-[16/10] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={materialImages[m.slug] || m.image}
                    alt={m.name}
                    loading="lazy"
                    className="zoom-img w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-serif text-xl">{m.name}</h2>
                    <span className={`text-[9px] tracking-[.2em] uppercase px-2 py-1 rounded-full ${m.available ? "bg-gold/20 text-champagne" : "bg-white/10 text-cream/50"}`}>{m.available ? "Available" : "Stock out"}</span>
                  </div>
                  <p className="text-sm text-cream/65 mb-4">{m.desc}</p>
                  <dl className="text-xs space-y-1.5 text-cream/55 mb-4">
                    {props.density && <div className="flex justify-between"><dt>Density</dt><dd>{props.density}</dd></div>}
                    {props.hardness && <div className="flex justify-between"><dt>Hardness</dt><dd>{props.hardness}</dd></div>}
                    {props.warranty && <div className="flex justify-between"><dt>Warranty</dt><dd className="text-right max-w-[60%]">{props.warranty}</dd></div>}
                  </dl>
                  <p className="text-[10px] tracking-[.2em] uppercase text-cream/40 mb-1.5">Available finishes</p>
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {finishes.map(f => <span key={f} className="glass rounded-full px-2.5 py-1 text-[10px]">{f}</span>)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gold font-semibold">AED {m.pricePerSqft}<span className="text-cream/40 text-xs font-normal"> /sqft</span></span>
                    <Link href="/customizer" className="text-[10px] tracking-[.2em] uppercase border-b border-gold/40 pb-0.5 hover:text-gold transition-colors">Commission →</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
