"use client";
import { useState } from "react";

const CATS = ["All", "Residential", "Commercial", "Main Entrance Doors", "Kitchens", "Furniture", "Wall Paneling", "Luxury Interiors"];

export default function ProjectsClient({ projects }) {
  const [cat, setCat] = useState("All");
  const [light, setLight] = useState(null);
  const shown = cat === "All" ? projects : projects.filter(p => (p.tags || "").toLowerCase().includes(cat.toLowerCase()));

  return (
    <div className="projects-page__content">
      <div className="projects-page__filters flex flex-wrap gap-2 mb-10">
        {CATS.map(c => (
          <button key={c} onClick={() => setCat(c)} className={`glass rounded-full px-5 py-2 text-xs tracking-[.15em] uppercase transition-all ${cat === c ? "text-gold border-gold/60" : "hover:border-white/40"}`}>{c}</button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {shown.map(p => (
          <article key={p.id} className="projects-page__card glass rounded-3xl overflow-hidden card-hover">
            <button onClick={() => setLight(p)} className="block w-full relative aspect-[16/10] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.title} loading="lazy" className="zoom-img w-full h-full object-cover" />
              <span className="absolute top-3 left-3 glass rounded-full px-3 py-1 text-[9px] tracking-[.2em] uppercase">{p.location}</span>
            </button>
            <div className="p-6">
              <h2 className="font-serif text-xl mb-1">{p.title}</h2>
              <p className="text-sm text-cream/60 mb-4">{p.desc}</p>
              <div className="grid grid-cols-2 gap-2">
                {[["Before", p.beforeImg], ["After", p.afterImg]].map(([l, src]) => src && (
                  <button key={l} onClick={() => setLight({ ...p, single: src, label: l })} className="relative rounded-xl overflow-hidden aspect-video border border-white/10 hover:border-gold/50 transition-all">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={l} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    <span className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[9px] tracking-widest uppercase ${l === "After" ? "bg-gold text-espresso font-semibold" : "glass"}`}>{l}</span>
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
        {shown.length === 0 && <p className="text-cream/50 col-span-2 py-16 text-center">No projects in this category yet.</p>}
      </div>

      {light && (
        <div className="projects-page__lightbox fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-6" onClick={() => setLight(null)}>
          <button className="absolute top-5 right-8 text-3xl hover:text-gold" aria-label="Close">×</button>
          <figure className="max-w-5xl w-full" onClick={e => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={light.single || light.image} alt={light.title} className="w-full max-h-[75vh] object-contain rounded-2xl" />
            <figcaption className="text-center mt-4">
              <p className="font-serif text-xl">{light.title} {light.label && <span className="text-gold text-sm uppercase tracking-widest">— {light.label}</span>}</p>
              <p className="text-sm text-cream/60 mt-1">{light.location} · {light.desc}</p>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
