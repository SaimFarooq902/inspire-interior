import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Media Walls & Wall Paneling — INSPIRE INTERIORS",
  description: "Architectural acoustic wall cladding, bookmatched timber veneer feature walls, backlit stone media units, and hidden concealed door integrations.",
};

export default function MediaWallsPage() {
  const panellingFeatures = [
    {
      title: "Fluted Vertical Slat Walls",
      desc: "Precision CNC milled natural American walnut or white oak acoustic slats over high-density acoustic felt.",
      specs: "25mm slat width · 15mm gap · NRC 0.85 acoustic dampening",
      image: "/site/1600566752355-35792bedcfea.jpg",
    },
    {
      title: "Bookmatched Veneer Media Walls",
      desc: "Consecutive sequence-matched natural timber veneers paired with floating cantilevered consoles and hidden wire management.",
      specs: "Integrated 4K LED backlighting · Subwoofer concealment cavity",
      image: "/site/1600585154340-be6161a56a0c.jpg",
    },
    {
      title: "Concealed Secret Flush Doors",
      desc: "Wall paneling that completely conceals powder room and private suite doors within continuous architectural grain lines.",
      specs: "Full-height floor to ceiling · Concealed magnetic latch",
      image: "/site/1600210492486-724fe5c67fb0.jpg",
    },
  ];

  return (
    <div className="catalog-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <p className="eyebrow text-gold mb-2">Architectural Paneling &amp; Cladding</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              Media Walls &amp; <em className="gold-text not-italic">Wall Paneling</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Transform expansive living rooms, majlises, and master suites with sequence-matched timber paneling, concealed secret doors, and bespoke floating media cabinetry.
            </p>
          </div>
          <div className="catalog-page__actions flex gap-3">
            <Link href="/calculator" className="btn btn-gold text-xs">
              Calculate Paneling Cost →
            </Link>
            <Link href="/book-measurement" className="btn btn-outline text-xs">
              Book Wall Survey
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {panellingFeatures.map((f) => (
            <div
              key={f.title}
              className="glass rounded-3xl overflow-hidden border border-white/10 card-hover flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.image} alt={f.title} className="w-full h-full object-cover zoom-img" />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-2xl text-cream mb-2">{f.title}</h3>
                <p className="text-xs text-cream/70 leading-relaxed mb-4">{f.desc}</p>
                <p className="text-[10px] tracking-wider font-mono text-gold/90 bg-gold/10 px-3 py-1.5 rounded-lg border border-gold/20 mb-6">
                  {f.specs}
                </p>
                <Link
                  href="/calculator"
                  className="btn btn-outline w-full text-center !py-2 !text-[11px] tracking-wider uppercase"
                >
                  Configure Dimensions &amp; Quote
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Majlis and Architectural Consultation */}
        <div className="glass-strong rounded-3xl p-8 lg:p-12 border border-[#C5A059]/40 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="eyebrow text-gold mb-1">Turnkey Majlis &amp; Villa Scope</p>
            <h2 className="font-serif text-3xl text-cream">Need Full Room Cladding &amp; Ceiling Beams?</h2>
            <p className="text-xs text-cream/70 mt-2 max-w-xl">
              We engineer coordinated ceiling timber coffers, hidden AC return air linear grilles, and floor-to-ceiling bookmatched paneling for premier residences.
            </p>
          </div>
          <div className="catalog-page__actions flex gap-3 shrink-0">
            <Link href="/boq" className="btn btn-gold text-xs">
              Add to Multi-Room BoQ
            </Link>
            <Link href="/contact" className="btn btn-outline text-xs">
              Contact Atelier
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
