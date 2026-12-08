import { prisma } from "@/lib/prisma";
import { Hero, CategoryStrip, ServicesStrip, Newsletter } from "@/components/Sections";
import { BannerSection, MaterialLibrary, SocialGallery } from "@/components/Sections2";
import { ProductCarousel } from "@/components/ProductCard";
import Link from "next/link";
import { safeDbRead } from "@/lib/safeDbRead";

export const dynamic = "force-dynamic";

function j(v) { try { return JSON.parse(v || "[]"); } catch { return []; } }
export default async function HomePage() {
  const [products, categories, banners, services, testimonials, projects, posts, contentRows] = await Promise.all([
    safeDbRead(() => prisma.product.findMany({
      where: { active: true },
      select: { id: true, name: true, slug: true, sku: true, category: true, price: true, compareAt: true, image: true, description: true, material: true, featured: true, bestSeller: true, newArrival: true },
    }), []),
    safeDbRead(() => prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, icon: true, image: true },
    }), []),
    safeDbRead(() => prisma.banner.findMany({ where: { visible: true, slot: "home" }, orderBy: { sortOrder: "asc" } }), []),
    safeDbRead(() => prisma.service.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }), []),
    safeDbRead(() => prisma.testimonial.findMany({ where: { visible: true } }), []),
    safeDbRead(() => prisma.project.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }), []),
    safeDbRead(() => prisma.socialPost.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }), []),
    safeDbRead(() => prisma.siteContent.findMany(), []),
  ]);
  const hero = {
    hero_title: "Bespoke interiors\ncrafted to last",
    hero_eyebrow: "Made for the way you live",
    hero_desc: "Thoughtful timber craft and tailored spaces, made for your home.",
    hero_image: "/site/1600585154340-be6161a56a0c.jpg",
    ...Object.fromEntries(contentRows.map(r => [r.key, r.value])),
  };

  const featured = products.filter(p => p.featured);
  const best = products.filter(p => p.bestSeller);
  const fresh = products.filter(p => p.newArrival);
  const seasonal = banners.find(b => b.style === "seasonal");
  const rest = banners.filter(b => b.style !== "seasonal");
  const localSocialImages = [
    "/products/palladio-walnut-main-door.jpg",
    "/products/andalusia-carved-entry-door.jpg",
    "/products/milano-matte-kitchen.jpg",
    "/site/1600585154340-be6161a56a0c.jpg",
    "/products/riviera-custom-villa-project.jpg",
    "/products/verona-glass-display-unit.jpg",
  ];
  const socialPosts = posts.map((post, index) => ({
    ...post,
    image: localSocialImages[index % localSocialImages.length],
  }));

  return (
    <div className="home-page">
      <Hero hero={hero} categories={categories} />
      <CategoryStrip categories={categories} />

      {/* Featured editorial */}
      <section className="px-6 lg:px-10 py-24 bg-espresso">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10 reveal">
            <div>
              <p className="eyebrow mb-3">Curated Selection</p>
              <h2 className="display text-4xl md:text-5xl">Signature <em className="gold-text not-italic">pieces</em></h2>
            </div>
            <Link href="/shop" className="btn btn-outline !text-[10px]">View all pieces →</Link>
          </div>
          <div className="reveal reveal-d1">
            <ProductCarousel products={featured} tag="Featured" />
          </div>
        </div>
      </section>

      {seasonal && <BannerSection banner={seasonal} />}

      {/* Best sellers + new arrivals, warm editorial */}
      <section className="px-6 lg:px-10 py-24 bg-cream text-espresso">
        <div className="max-w-7xl mx-auto space-y-20">
          {[["Best Sellers", best], ["New Arrivals", fresh]].map(([title, list], i) => (
            <div key={title} className={i ? "reveal" : ""}>
              <div className="flex items-end justify-between gap-6 mb-10">
                <h2 className="display text-3xl md:text-4xl">{title}</h2>
                <Link href="/shop" className="text-[11px] tracking-[.2em] uppercase border-b border-espresso/30 hover:border-gold pb-1 transition-colors">Shop all</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {list.slice(0, 4).map(p => (
                  <Link key={p.id} href={`/product/${p.slug}`} className="group card-hover rounded-2xl overflow-hidden bg-white/70 border border-espresso/10">
                    <div className="aspect-[4/5] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image || "/products/firenze-dining-table.jpg"}
                        alt={p.name}
                        loading="lazy"
                        className="zoom-img w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <p className="font-serif text-base leading-snug group-hover:text-[#8a6a2f] transition-colors">{p.name}</p>
                      <p className="text-sm text-espresso/60 mt-1">From AED {Number(p.price).toLocaleString()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <BannerSection banner={rest[0]} />
      <ServicesStrip services={services} />
      <MaterialLibrary />

      {/* Projects & transformations */}
      <section className="px-6 lg:px-10 py-24 bg-espresso">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 reveal">
            <p className="eyebrow mb-3">Completed Projects</p>
            <h2 className="display text-4xl md:text-5xl">Before &amp; <em className="gold-text not-italic">after</em></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map(pr => (
              <div key={pr.id} className="reveal glass rounded-3xl overflow-hidden card-hover">
                <div className="relative aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pr.image || "/site/1600585154340-be6161a56a0c.jpg"}
                    alt={pr.title}
                    loading="lazy"
                    className="zoom-img w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 glass rounded-full px-3 py-1 text-[9px] tracking-[.2em] uppercase">{pr.location}</span>
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-xl mb-1">{pr.title}</h3>
                  <p className="text-sm text-cream/60 mb-4">{pr.desc}</p>
                  <div className="grid grid-cols-2 gap-2 text-center text-[10px] tracking-[.18em] uppercase">
                    <div className="relative rounded-xl overflow-hidden aspect-video">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/products/modena-sliding-wardrobe.jpg" alt="Before" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 glass rounded-full px-2 py-0.5">Before</span>
                    </div>
                    <div className="relative rounded-xl overflow-hidden aspect-video">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/products/riviera-custom-villa-project.jpg" alt="After" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-gold text-espresso rounded-full px-2 py-0.5 font-semibold">After</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Craft / workshop + story */}
      <section className="bg-cream text-espresso py-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          <div className="reveal relative rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/1600607687939-ce8a6c25118c.jpg" alt="Contemporary interior featuring timber cabinetry" loading="lazy" className="zoom-img w-full h-full object-cover" />
          </div>
          <div className="reveal reveal-d2">
            <p className="eyebrow mb-4">The Atelier</p>
            <h2 className="display text-4xl md:text-5xl mb-6">Fifteen years of <em className="gold-text not-italic">quiet obsession</em></h2>
            <p className="text-espresso/70 leading-relaxed mb-8 max-w-lg">
              From a single workshop in Al Quoz, Inspire Interiors has grown into the UAE's trusted atelier for bespoke timber craft —
              doors that greet, kitchens that gather, wardrobes that remember. Every commission is measured, drawn, and built by hand.
            </p>
            <div className="grid grid-cols-3 gap-6 mb-9 max-w-md">
              {[["2,400+", "Installations"], ["48", "Master Artisans"], ["10yr", "Warranty"]].map(([n, l]) => (
                <div key={l}><p className="font-serif text-3xl text-[#8a6a2f]">{n}</p><p className="text-[10px] tracking-[.2em] uppercase text-espresso/50 mt-1">{l}</p></div>
              ))}
            </div>
            <Link href="/story" className="btn btn-ghost">Read our story</Link>
          </div>
        </div>
      </section>

      <BannerSection banner={rest[1]} />

      {/* Testimonials */}
      <section className="px-6 lg:px-10 py-24 bg-chocolate border-y border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 reveal">
            <p className="eyebrow mb-3">Client Voices</p>
            <h2 className="display text-4xl md:text-5xl">Words from the <em className="gold-text not-italic">homes</em></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(t => (
              <figure key={t.id} className="reveal glass rounded-3xl p-8 card-hover">
                <div className="text-gold text-sm tracking-[.3em] mb-4">{"★".repeat(t.rating)}</div>
                <blockquote className="font-serif text-lg leading-relaxed mb-6">“{t.quote}”</blockquote>
                <figcaption>
                  <p className="text-sm">{t.name}</p>
                  <p className="text-xs text-cream/50 mt-0.5">{t.location}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <SocialGallery posts={socialPosts} instagram={hero.instagram} facebook={hero.facebook} />
      <Newsletter />
    </div>
  );
}
