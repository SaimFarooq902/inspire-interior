import Link from "next/link";

export const metadata = {
  title: "Craftsmanship, Workshop & Atelier Videos — INSPIRE INTERIORS",
  description: "Step inside our woodworking atelier: 5-axis CNC carving, traditional mortise-and-tenon joinery, sterile spray booths, and master craftsmen hand-finishing bespoke millwork.",
};

export default function CraftsmanshipPage() {
  const processes = [
    {
      step: "01",
      title: "Kiln-Dried Timber Grading & Acclimatization",
      desc: "Every raw flitch of Burma teak, American walnut, and white oak is acclimatized to regional humidity levels before precision milling to guarantee dimensional equilibrium.",
    },
    {
      step: "02",
      title: "5-Axis CNC Precision & Hand Carving",
      desc: "Architectural profiles are rough-milled on 5-axis CNC machines before master woodcarvers hand-chisel relief details, chamfers, and classical heritage motifs.",
    },
    {
      step: "03",
      title: "Traditional Jointing & Inlay",
      desc: "Solid timber mortise and tenons, concealed structural steel tie-rods, and hairline-tolerance cast brass inlays ensure heirloom structural longevity.",
    },
    {
      step: "04",
      title: "Clean-Room Italian Polyurethane Lacquering",
      desc: "Finishing takes place in pressurized, temperature-controlled spray booths using premium Italian non-yellowing polyurethanes, followed by hand-rubbed wax burnishing.",
    },
    {
      step: "05",
      title: "Factory Pre-Hanging & Hardware Fitting",
      desc: "Every door is pre-hung in its matching hardwood frame at the atelier. Hinges, magnetic latches, and drop seals are tested before crating.",
    },
    {
      step: "06",
      title: "Turnkey Site Laser Installation",
      desc: "Our internal team of master joiners delivers and installs each portal on site using calibrated laser leveling for seamless shadow gap integration.",
    },
  ];

  return (
    <div className="pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div className="max-w-3xl">
            <p className="eyebrow text-gold mb-2">Fifteen Years of Precision</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
              Master Craftsmanship &amp; <em className="gold-text not-italic">Atelier</em>
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 leading-relaxed">
              Explore how raw logs from certified sustainable forests are transformed into magnificent architectural portals and bespoke residential millwork.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/book-measurement" className="btn btn-gold text-xs">
              Book Site Survey
            </Link>
            <Link href="/visualizer" className="btn btn-outline text-xs">
              3D Grain Visualizer
            </Link>
          </div>
        </div>

        {/* Video / Workshop Showcase Grid */}
        <div id="videos" className="grid lg:grid-cols-2 gap-8 mb-16">
          <div className="glass-strong rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/site/1600585154340-be6161a56a0c.jpg"
                alt="Workshop Joinery Atelier"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute text-center px-4">
                <span className="w-16 h-16 rounded-full bg-gold/90 text-espresso flex items-center justify-center mx-auto mb-3 shadow-xl">
                  ▶
                </span>
                <p className="font-serif text-xl text-cream">Workshop Tour: Raw Timber to Polished Portal</p>
                <p className="text-xs text-gold/80 mt-1 uppercase tracking-widest font-mono">Al Quoz Atelier &amp; CNC Floor</p>
              </div>
            </div>
            <div className="p-6 text-xs text-cream/70">
              <p>Watch master craftsmen calibrate 3D hinges, bookmatch walnut veneer leaves, and inspect final door clearances before site dispatch.</p>
            </div>
          </div>

          <div className="glass-strong rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/site/1512455177061-36ecf6ea53dc.jpg"
                alt="Hand Wood Polishing"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute text-center px-4">
                <span className="w-16 h-16 rounded-full bg-gold/90 text-espresso flex items-center justify-center mx-auto mb-3 shadow-xl">
                  ▶
                </span>
                <p className="font-serif text-xl text-cream">Hand Polishing &amp; Italian Lacquer Application</p>
                <p className="text-xs text-gold/80 mt-1 uppercase tracking-widest font-mono">Sterile Clean-Room Finishing</p>
              </div>
            </div>
            <div className="p-6 text-xs text-cream/70">
              <p>Witness the multi-stage wet sanding and hand-wax burnishing process that provides our doors with their signature satin feel.</p>
            </div>
          </div>
        </div>

        {/* 6 Step Production Sequence */}
        <div className="mb-16">
          <div className="mb-8">
            <p className="eyebrow text-gold mb-1">Standard Operating Procedure</p>
            <h2 className="font-serif text-3xl text-cream">Our 6-Stage Manufacturing Journey</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {processes.map((p) => (
              <div
                key={p.step}
                className="glass rounded-2xl p-6 border border-white/10 hover:border-gold/40 transition-colors"
              >
                <span className="font-serif text-4xl text-gold/50 block mb-3 font-medium">
                  {p.step}
                </span>
                <h3 className="font-serif text-xl text-cream mb-2">{p.title}</h3>
                <p className="text-xs text-cream/65 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
