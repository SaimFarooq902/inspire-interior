import { prisma } from "@/lib/prisma";
import { safeDbRead } from "@/lib/safeDbRead";
import CustomizerClient from "./CustomizerClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Product Customizer — Inspire Interiors" };

export default async function CustomizerPage() {
  const [materials, products] = await Promise.all([
    safeDbRead(() => prisma.material.findMany({ orderBy: { sortOrder: "asc" } }), []),
    safeDbRead(() => prisma.product.findMany({ where: { active: true }, select: { id: true, name: true } }), []),
  ]);
  return (
    <div className="customizer-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <p className="eyebrow mb-3">The Commission Desk</p>
          <h1 className="display text-4xl md:text-6xl">Design your <em className="gold-text not-italic">bespoke</em> piece</h1>
          <p className="text-cream/60 mt-4 max-w-xl">Choose the wood, dimensions, finish and features. Estimates are calculated live from our configured material rates — then confirmed by our workshop.</p>
        </div>
        <CustomizerClient materials={materials} products={products} />
      </div>
    </div>
  );
}
