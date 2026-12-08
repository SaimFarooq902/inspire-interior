"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Icon } from "./Icon";

export function Hero({ hero, categories }) {
  const [loaded, setLoaded] = useState(false);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    setLoaded(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => setOffset(window.scrollY * 0.25);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const titleLines = (hero.hero_title || "").split("\n");

  return (
    <section className="home-hero relative min-h-[70vh] md:min-h-[92vh] flex items-center overflow-hidden">
      {/* Cinematic background */}
      <div className="absolute inset-0" style={{ transform: `translateY(${offset}px)` }}>
        <Image
          src={hero.hero_image || "/site/1600585154340-be6161a56a0c.jpg"}
          alt="Contemporary luxury home framed by mature trees"
          fill
          priority
          quality={78}
          sizes="100vw"
          unoptimized={/^https?:\/\//i.test(hero.hero_image || "")}
          className={`object-cover transition-transform duration-[2000ms] ${loaded ? "scale-100" : "scale-110"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/60 to-espresso/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-transparent to-espresso/40" />
      </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full flex flex-col lg:grid lg:grid-cols-[1.2fr_.8fr] gap-8 md:gap-12 items-center pt-24 pb-20 md:pt-32 md:pb-40">
        <div>
          <p className={`eyebrow glass inline-block px-4 py-2 rounded-full mb-6 transition-all duration-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>✦ {hero.hero_eyebrow}</p>
          <h1 className="display text-4xl sm:text-5xl md:text-7xl mb-6">
            {titleLines.map((line, i) => (
              <span key={i} className={`block transition-all duration-1000 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${.15 + i * .15}s` }}>
                {i === titleLines.length - 1 ? <em className="gold-text not-italic">{line}</em> : line}
              </span>
            ))}
          </h1>
          <p className={`max-w-lg text-cream/75 leading-relaxed mb-9 transition-all duration-1000 delay-[.5s] ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>{hero.hero_desc}</p>
          <div className={`flex flex-wrap gap-4 transition-all duration-1000 delay-[.65s] ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <Link href="/shop" className="btn btn-gold">Explore the Collection</Link>
            <Link href="/story" className="btn btn-outline">Our Atelier Story</Link>
          </div>
          <div className={`flex flex-wrap gap-x-8 gap-y-3 mt-10 text-[11px] tracking-[.2em] uppercase text-cream/55 transition-all duration-1000 delay-[.8s] ${loaded ? "opacity-100" : "opacity-0"}`}>
            <span className="flex items-center gap-2"><span className="text-gold">✓</span> 15 Years in the UAE</span>
            <span className="flex items-center gap-2"><span className="text-gold">✓</span> 2,400+ Installations</span>
            <span className="flex items-center gap-2"><span className="text-gold">✓</span> 10-Year Warranty</span>
          </div>
        </div>

        {/* Floating glass feature panel */}
        <div className={`hidden lg:block transition-all duration-1000 delay-500 ${loaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"}`}>
          <div className="floaty glass rounded-3xl p-8 shadow-2xl">
            <p className="eyebrow mb-6">Why Inspire</p>
            <ul className="space-y-5">
              {[["Premium Quality", "Museum-grade finishes, sourced hardwoods", "✦"],
              ["Expert Craftsmanship", "Master artisans, hand-finished joinery", "⚒"],
              ["Regional Delivery", "White-glove service across the GCC", "→"],
              ["Customer Support", "Concierge care, 6 days a week", "☎"]].map(([t, d, g]) => (
                <li key={t} className="flex gap-4 items-start border-b border-white/10 last:border-0 pb-4 last:pb-0">
                  <span className="w-9 h-9 shrink-0 rounded-full border border-gold/40 text-gold flex items-center justify-center text-sm">{g}</span>
                  <div><p className="text-sm font-medium">{t}</p><p className="text-xs text-cream/55 mt-0.5">{d}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryStrip({ categories }) {
  return (
    <section className="relative z-20 -mt-16 md:-mt-28 px-4 sm:px-6 lg:px-10">
      <div className="max-w-7xl mx-auto glass-strong rounded-3xl p-3 sm:p-4 md:p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 shadow-2xl">
        {categories.map(c => (
          <Link key={c.id} href={`/shop?category=${c.slug}`}
            className="group relative rounded-2xl overflow-hidden aspect-[3/4] border border-white/10 hover:border-gold transition-all duration-500">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt={c.name} loading="lazy" className="zoom-img absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/95 via-espresso/40 to-transparent group-hover:via-espresso/20 transition-all duration-500" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="text-gold text-lg block mb-1">{c.icon === "door" ? "⌂" : c.icon === "sofa" ? "⌸" : c.icon === "chef" ? "⌫" : c.icon === "shirt" ? "⌯" : c.icon === "ruler" ? "⌗" : "✦"}</span>
              <p className="font-serif text-sm md:text-base">{c.name}</p>
              <span className="block h-px w-0 bg-gold transition-all duration-500 group-hover:w-full mt-2" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ServicesStrip({ services }) {
  return (
    <section className="px-6 lg:px-10 py-20 bg-[#0D0705] text-cream">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {services.map(s => (
          <div key={s.id} className="glass rounded-2xl p-6 flex gap-4 items-start card-hover">
            <span className="w-11 h-11 shrink-0 rounded-full border border-champagne/35 bg-[#2B1810]/70 text-champagne flex items-center justify-center">
              <Icon name={s.icon} className="w-5 h-5" />
            </span>
            <div><p className="font-serif text-lg text-cream">{s.title}</p><p className="text-sm text-cream/60 mt-1">{s.desc}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Newsletter() {
  const [done, setDone] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get("email");
    const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    if (r.ok) setDone(true);
  };
  return (
    <section className="px-6 lg:px-10 py-24 bg-espresso relative overflow-hidden">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-gold/10 blur-[120px]" />
      <div className="max-w-2xl mx-auto text-center relative reveal">
        <p className="eyebrow mb-4">The Atelier Letter</p>
        <h2 className="display text-4xl md:text-5xl mb-4">Interiors, <em className="gold-text not-italic">monthly</em></h2>
        <p className="text-cream/65 mb-8">One considered email a month — new collections, atelier stories and private previews.</p>
        {done ? <p className="text-gold font-serif text-xl">Welcome. The first letter is on its way. ✦</p> : (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input required name="email" type="email" placeholder="your@email.com" className="field flex-1 text-center sm:text-left" />
            <button className="btn btn-gold">Subscribe</button>
          </form>
        )}
      </div>
    </section>
  );
}

export function Countdown({ endsAt }) {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    const tick = () => {
      const d = Math.max(0, new Date(endsAt) - Date.now());
      setLeft({ d: Math.floor(d / 864e5), h: Math.floor(d / 36e5) % 24, m: Math.floor(d / 6e4) % 60, s: Math.floor(d / 1e3) % 60 });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  if (!left) return null;
  const units = [["Days", left.d], ["Hrs", left.h], ["Min", left.m], ["Sec", left.s]];
  return (
    <div className="flex flex-wrap gap-2">
      {units.map(([label, value]) => (
        <div key={label} className="glass rounded-xl px-3 py-2 min-w-[56px] text-center">
          <p className="font-serif text-xl text-champagne">{String(value).padStart(2, "0")}</p>
          <p className="text-[9px] tracking-[.2em] uppercase text-cream/50">{label}</p>
        </div>
      ))}
    </div>
  );
}
