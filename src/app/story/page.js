import Link from "next/link";

export default function StoryPage() {
  return (
    <div className="story-page bg-espresso min-h-screen">
      <section className="story-page__hero relative pt-40 pb-24 px-6 lg:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/site/1618221195710-dd6b41faaea6.jpg" alt="Timber-clad contemporary residence" className="story-page__hero-image absolute inset-0 w-full h-full object-cover" />
        <div className="story-page__hero-scrim absolute inset-0 bg-espresso/80" />
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="eyebrow mb-4">Since 2009 · Al Quoz, Dubai</p>
          <h1 className="display text-4xl sm:text-5xl md:text-7xl mb-6">The <em className="gold-text not-italic">Atelier</em> Story</h1>
          <p className="text-cream/75 max-w-2xl mx-auto">One workshop. Forty-eight artisans. A city that builds fast — and one brand that builds slowly, deliberately, by hand.</p>
        </div>
      </section>
      <section className="px-6 lg:px-10 py-24">
        <div className="max-w-3xl mx-auto space-y-6 text-cream/70 leading-relaxed">
          <p className="font-serif text-2xl text-cream">Inspire Interiors began with a single door.</p>
          <p>In 2009, our founder carved an entrance for a villa in Jumeirah — walnut, hand-planed, brass inlaid. The neighbours asked. Then the neighbours' architects asked. Today that same door still opens a home in Jumeirah, and the atelier behind it has completed more than 2,400 installations across the Emirates.</p>
          <p>We do not laminate. We do not rush. Every commission begins at the timber rack, passes through the hands of master joiners, and leaves the workshop only when it earns the Inspire mark. Our kitchens gather families. Our wardrobes hold decades. Our doors greet you home.</p>
          <p className="text-gold font-serif text-xl">"Build it as if your own name is on the house."</p>
        </div>
        <div className="max-w-5xl mx-auto mt-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {["Sustainably sourced hardwoods", "Hand-finished joinery", "10-year structural warranty", "White-glove installation"].map((t, i) => (
            <div key={t} className="glass rounded-2xl p-6 text-center card-hover">
              <p className="text-gold font-serif text-3xl mb-2">{String(i + 1).padStart(2, "0")}</p>
              <p className="text-sm text-cream/70">{t}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-16">
          <Link href="/shop" className="btn btn-gold">Begin Your Commission</Link>
        </div>
      </section>
    </div>
  );
}
