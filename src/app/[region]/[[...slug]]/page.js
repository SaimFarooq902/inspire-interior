import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { safeDbRead } from "@/lib/safeDbRead";

// Regional landing pages: /uae, /uae/dubai, /uae/abu-dhabi, /uae/sharjah, /pakistan, /international
// Content and SEO come from the database (Admin → CMS → Landing Pages) — never duplicated content.
export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const regionSegment = params?.region;
  const raw = params?.slug;
  const key = [regionSegment, ...(Array.isArray(raw) ? raw : raw ? [raw] : [])].filter(Boolean).join("/");
  const page = await prisma.landingPage.findUnique({ where: { slug: key } }).catch(() => null);
  if (!page) return {};
  return {
    title: page.seoTitle || page.title,
    description: page.seoDesc || page.subtitle,
    alternates: { canonical: "/" + key },
    openGraph: { title: page.seoTitle || page.title, description: page.seoDesc || page.subtitle, images: page.heroImage ? [page.heroImage] : [] },
  };
}

export default async function RegionalLanding({ params }) {
  const regionSegment = params?.region;
  const raw = params?.slug;
  const key = [regionSegment, ...(Array.isArray(raw) ? raw : raw ? [raw] : [])].filter(Boolean).join("/");
  const page = await safeDbRead(() => prisma.landingPage.findUnique({ where: { slug: key } }), null);
  if (!page || !page.active) notFound();

  const region = await safeDbRead(() => prisma.region.findUnique({ where: { code: page.regionCode } }), null);
  const zones = await safeDbRead(() => prisma.deliveryZone.findMany({ where: { regionCode: page.regionCode, active: true } }), []);
  const body = safeJson(page.body);
  const products = await safeDbRead(() => prisma.product.findMany({ where: { active: true, featured: true }, take: 4 }), []);
  const testimonials = await safeDbRead(() => prisma.testimonial.findMany({ where: { visible: true }, take: 3 }), []);
  const cityNames = body.city ? null : (body.regions || []);

  const waNumber = "966501967501";
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent("Hello Inspire Interiors, I'd like a quote for my project in " + (body.city || region?.name || "your area") + ".")}`;

  return (
    <div>
      {/* Region hero */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden">
        {page.heroImage && <Image src={page.heroImage} alt={page.title} fill priority className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B18] via-[#1E1B18]/40 to-transparent" />
        <div className="relative z-10 px-6 lg:px-16 pb-16 max-w-4xl">
          <p className="tracking-[.3em] uppercase text-[11px] text-[#C5A059] mb-4">{region?.name || "International"}</p>
          <h1 className="display text-4xl md:text-6xl leading-[1.05]">{page.title}</h1>
          <p className="mt-5 text-lg text-cream/80 max-w-2xl">{page.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-gold">Explore Collections</Link>
            <a href={waHref} className="btn btn-outline">WhatsApp {region?.name ? "in " + region.name : "Us"}</a>
          </div>
        </div>
      </section>

      {/* Delivery zones */}
      {zones.length > 0 && (
        <section className="px-6 lg:px-16 py-16">
          <h2 className="display text-2xl mb-2">Delivery in {region?.name}</h2>
          <p className="text-cream/50 text-sm mb-6">White-glove delivery, installed and finished on site.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {zones.map(z => (
              <div key={z.id} className="glass rounded-xl p-4">
                <p className="font-serif text-lg">{z.city}</p>
                <p className="text-xs text-cream/50">{z.charge > 0 ? region?.currency + " " + z.charge.toLocaleString() : "Quotation"} · {z.etaDays} days</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured products available in this region */}
      <section className="px-6 lg:px-16 py-10">
        <h2 className="display text-2xl mb-6">Available in {region?.name}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map(p => (
            <Link key={p.id} href={"/product/" + p.slug} className="group">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-black/20">
                <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <p className="mt-3 font-serif">{p.name}</p>
              <p className="text-gold text-sm">{region?.currency === "AED" ? "AED " : ""}{p.price.toLocaleString()}{region?.currency !== "AED" ? " AED" : ""}</p>
            </Link>
          ))}
        </div>
        {body.note && <p className="mt-4 text-xs text-cream/40">{body.note}</p>}
      </section>

      {/* Verified local testimonials */}
      <section className="px-6 lg:px-16 py-10">
        <h2 className="display text-2xl mb-6">From Our Clients</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {testimonials.map(t => (
            <blockquote key={t.id} className="glass rounded-2xl p-6">
              <div className="text-gold mb-2">{"★".repeat(t.rating)}</div>
              <p className="text-sm text-cream/80">“{t.quote}”</p>
              <footer className="mt-3 text-xs text-cream/50">{t.name} · {t.location}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Local contact */}
      <section className="px-6 lg:px-16 py-14">
        <div className="glass-strong rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="display text-2xl">Speak to our {body.city || region?.name} team</h2>
            <p className="text-cream/60 mt-2 text-sm">{region?.phone} · {region?.email}</p>
            {cityNames && <p className="text-xs text-cream/40 mt-2">Serving: {cityNames.join(" · ")}</p>}
          </div>
          <div className="flex gap-3">
            <Link href="/contact" className="btn btn-outline">Contact</Link>
            {waHref && <a href={waHref} className="btn btn-gold">WhatsApp Us</a>}
          </div>
        </div>
      </section>
    </div>
  );
}

function safeJson(s) {
  try { return JSON.parse(s || "{}"); } catch { return {}; }
}
