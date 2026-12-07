import { prisma } from "@/lib/prisma";
import { safeDbRead } from "@/lib/safeDbRead";
import { ProductGrid } from "@/components/ProductCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ShopPage({ searchParams }) {
  const { category, tag, q } = searchParams;
  const where = { active: true };
  if (category) where.category = category;
  if (q) where.name = { contains: q };
  let products = await safeDbRead(() => prisma.product.findMany({ where }), []);
  if (tag === "best") products = products.filter(p => p.bestSeller);
  if (tag === "new") products = products.filter(p => p.newArrival);
  if (tag === "featured") products = products.filter(p => p.featured);

  const categories = await safeDbRead(() => prisma.category.findMany({ orderBy: { sortOrder: "asc" } }), []);
  const title = category ? categories.find(c => c.slug === category)?.name : tag === "best" ? "Best Sellers" : tag === "new" ? "New Arrivals" : tag === "featured" ? "Featured" : "The Full Collection";

  return (
    <div className="shop-page pt-28 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="shop-page__intro mb-10">
          <p className="eyebrow mb-3">Inspire Interiors</p>
          <h1 className="display text-3xl sm:text-4xl md:text-6xl">{title}</h1>
        </div>
        <div className="shop-page__filters flex gap-2 flex-wrap mb-10">
          <Link href="/shop" className={`glass rounded-full px-5 py-2 text-xs tracking-[.15em] uppercase transition-all ${!category && !tag ? "text-gold border-gold/60" : "hover:border-gold"}`}>All</Link>
          {categories.map(c => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} className={`glass rounded-full px-5 py-2 text-xs tracking-[.15em] uppercase transition-all ${category === c.slug ? "text-gold border-gold/60" : "hover:border-gold"}`}>{c.name}</Link>
          ))}
          <Link href="/shop?tag=new" className={`glass rounded-full px-5 py-2 text-xs tracking-[.15em] uppercase transition-all ${tag === "new" ? "text-gold border-gold/60" : "hover:border-gold"}`}>New</Link>
        </div>
        {products.length === 0 ? (
          <p className="text-cream/50 py-20 text-center">No pieces in this collection yet — explore everything.</p>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  );
}
