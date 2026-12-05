"use client";
import { useState } from "react";
import Link from "next/link";
import { Countdown } from "./Sections";

const MATERIALS = [
  { name: "American Walnut", hex: "#5C3A21", note: "Deep, chocolate grain" },
  { name: "White Oak", hex: "#B08D6A", note: "Light, honeyed warmth" },
  { name: "Smoked Ash", hex: "#3E2F26", note: "Moody, silken grey-brown" },
  { name: "Teak", hex: "#9A6A3B", note: "Golden, oil-rich" },
  { name: "Mahogany", hex: "#6E3418", note: "Regal, crimson-brown" },
  { name: "Sapele", hex: "#7A3B22", note: "Ribbon-striped figure" },
];

export function MaterialLibrary() {
  const [sel, setSel] = useState(0);
  return (
    <section id="materials" className="bg-chocolate py-24 px-6 lg:px-10 border-y border-white/10">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
        <div className="reveal">
          <p className="eyebrow mb-4">The Material Library</p>
          <h2 className="display text-4xl md:text-5xl mb-6">Wood, chosen the way <em className="gold-text not-italic">jewels</em> are</h2>
          <p className="text-cream/65 mb-8 max-w-md">Every commission begins at the timber rack. Select a species to feel its character.</p>
          <div className="space-y-2">
            {MATERIALS.map((m, i) => (
              <button key={m.name} onClick={() => setSel(i)}
                className={`w-full text-left flex items-center gap-4 rounded-xl px-4 py-3 transition-all border ${sel === i ? "border-gold/60 bg-white/5" : "border-white/10 hover:border-white/25"}`}>
                <span className="w-10 h-10 rounded-full border border-white/20 shrink-0" style={{ background: m.hex }} />
                <span className="flex-1"><span className="block text-sm">{m.name}</span><span className="block text-xs text-cream/50">{m.note}</span></span>
                {sel === i && <span className="text-gold text-xs tracking-[.2em]">SELECTED</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="reveal reveal-d2 relative">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden glass">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/products/palladio-walnut-main-door.jpg"
              alt="Wood macro" className="w-full h-full object-cover" style={{ filter: `hue-rotate(${sel * 14}deg) sepia(${.1 + sel * .05})` }} />
          </div>
          <div className="glass-strong rounded-2xl absolute -bottom-6 left-6 right-6 md:right-auto md:w-72 p-5 flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl border border-white/25" style={{ background: MATERIALS[sel].hex }} />
            <div><p className="font-serif text-lg">{MATERIALS[sel].name}</p><p className="text-xs text-cream/55">Grade A · Kiln-dried · FSC®</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BannerSection({ banner }) {
  if (!banner) return null;
  const style = banner.style || "seasonal";
  const seasonal = style === "seasonal";
  return (
    <section className={`px-6 lg:px-10 ${seasonal ? "py-20 bg-espresso" : "py-0"}`}>
      <div className={`max-w-7xl mx-auto relative w-full min-w-0 overflow-hidden ${seasonal ? "rounded-3xl" : ""} reveal`}>
        <div className={`relative w-full min-w-0 ${seasonal ? "aspect-[16/8] min-h-[420px]" : "aspect-[21/9] min-h-[360px]"}`}>
          {banner.video ? (
            <video src={banner.video} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={banner.image}
              alt={banner.title}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/site/1600585154340-be6161a56a0c.jpg";
              }}
              className="zoom-img absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className={`absolute inset-0 ${seasonal ? "bg-gradient-to-r from-espresso/90 via-espresso/50 to-transparent" : "bg-espresso/55"}`} />
          <div className={`relative z-10 h-full w-full min-w-0 flex flex-col justify-center p-6 sm:p-8 md:p-14 ${seasonal ? "max-w-xl" : "items-center text-center mx-auto max-w-3xl"}`}>
            {banner.discount && <span className="glass rounded-full px-4 py-1.5 text-xs tracking-[.25em] text-champagne w-max mb-5">{banner.discount}</span>}
            <h2 className={`display w-full max-w-full break-words ${seasonal ? "text-3xl sm:text-4xl md:text-6xl" : "text-3xl md:text-5xl text-champagne"} mb-3`}>{banner.title}</h2>
            {banner.subtitle && <p className="text-cream/75 mb-7 max-w-md">{banner.subtitle}</p>}
            {seasonal && banner.endsAt && <div className="mb-7"><Countdown endsAt={banner.endsAt} /></div>}
            <Link href={banner.ctaHref || "/shop"} className="btn btn-gold w-max">{banner.ctaText || "Shop now"}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SocialGallery({ posts, instagram, facebook }) {
  return (
    <section className="bg-[#100B08] py-24 px-6 lg:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 reveal">
          <div>
            <p className="eyebrow mb-3">Social Atelier</p>
            <h2 className="display text-4xl md:text-5xl">Life at the <em className="gold-text not-italic">workshop</em></h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={instagram || "#"} target="_blank" rel="noreferrer" className="btn btn-outline !text-[10px]">Follow on Instagram</a>
            <a href={facebook || "#"} target="_blank" rel="noreferrer" className="btn btn-outline !text-[10px]">Follow on Facebook</a>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {posts.map(p => {
            const inner = (
              <div className="group relative rounded-2xl overflow-hidden aspect-[4/5] border border-white/10 hover:border-gold/60 transition-all duration-500">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.caption}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = "/products/riviera-custom-villa-project.jpg";
                  }}
                  className="zoom-img w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-4">
                  <p className="text-xs leading-snug">{p.caption}</p>
                </div>
                {p.kind === "reel" && <span className="absolute top-3 right-3 glass rounded-full px-2 py-1 text-[9px] tracking-widest uppercase">▶ Reel</span>}
                {p.platform === "facebook" && <span className="absolute top-3 left-3 text-[9px] tracking-widest glass rounded-full px-2 py-1">f</span>}
              </div>
            );
            return p.link ? (
              <a key={p.id} href={p.link} target="_blank" rel="noreferrer">{inner}</a>
            ) : <div key={p.id}>{inner}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
