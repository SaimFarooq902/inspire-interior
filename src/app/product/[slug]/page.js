import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductClient from "./ProductClient";
import { ProductGrid } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }) {
  const p = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!p) notFound();
  let related = await prisma.product.findMany({ where: { category: p.category, active: true, id: { not: p.id } }, take: 4 });
  if (!related.length) related = await prisma.product.findMany({ where: { active: true, id: { not: p.id } }, take: 4 });

  return (
    <div className="product-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-7xl mx-auto">
        <ProductClient p={p} gallery={(() => { try { return JSON.parse(p.gallery || "[]"); } catch { return []; } })()} />
        {related.length > 0 && (
          <div className="product-page__related mt-24">
            <h2 className="display text-3xl mb-8">You may also <em className="gold-text not-italic">admire</em></h2>
            <ProductGrid products={related} />
          </div>
        )}
      </div>
    </div>
  );
}
