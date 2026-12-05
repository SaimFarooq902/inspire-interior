import Link from "next/link";

export const metadata = {
  title: "Frequently Asked Questions — INSPIRE INTERIORS",
  description: "Answers about timber species, lead times, climate acclimatization, 3D laser measurement, acoustic door cores, and international shipping.",
};

export default function FAQPage() {
  const faqs = [
    {
      q: "How do your timber doors withstand extreme temperature and humidity changes in Pakistan, Saudi Arabia, and the UAE?",
      a: "All raw logs are kiln-dried to an exact 8%–10% moisture content in computer-regulated vacuum kilns. We use stiles with multi-layer engineered timber cores wrapped in 4mm natural hardwood lamellas, accompanied by internal concealed steel stabilizer rods. This prevents bow, twist, or cup even with heavy summer temperature swings.",
    },
    {
      q: "What is your typical manufacturing lead time for custom doors and kitchens?",
      a: "Standard bespoke doors require 3 to 4 weeks from approved shop drawings and site laser measurement. Complete villa packages, luxury kitchen cabinetry, and sequence-matched wall paneling take approximately 5 to 6 weeks including factory pre-hanging and finish curing.",
    },
    {
      q: "Do you supply only or provide turnkey site installation?",
      a: "We offer both models. Across our primary hubs in the UAE, Saudi Arabia, and Pakistan, our dedicated in-house joiners provide turnkey delivery, laser leveling, architrave fitting, and hardware adjustment. For overseas exports, items are crated in ISPM-15 export-compliant wooden crates with comprehensive installation drawings and technical support.",
    },
    {
      q: "Can you match existing architectural drawings, designer renderings, or moodboards?",
      a: "Yes. Over 70% of our commissions are bespoke specifications designed by architects and interior designers. You can submit CAD DWGs, PDFs, or 3D renders to our estimating department for structural verification and line-item pricing.",
    },
    {
      q: "What warranty do you provide on custom woodwork?",
      a: "We provide a 10-Year Comprehensive Structural Warranty against delamination, joint failure, or internal core separation, as well as a 5-Year Warranty on Italian polyurethane surface finishes and factory-supplied German hardware.",
    },
    {
      q: "How does the site measurement booking work?",
      a: "You can book a measurement directly through our website or via WhatsApp. An experienced technical surveyor will visit your villa or job site with laser distance tools, spirit levels, and a physical timber sample box containing natural hardwood swatches and finish options.",
    },
    {
      q: "Can I receive indicative pricing before booking a site visit?",
      a: "Yes. Our Live Woodwork Price Calculator allows you to configure exact dimensions, timber species, cores, and hardware packages to generate immediate decimal-safe cost estimates and add items directly to a multi-room BoQ schedule.",
    },
  ];

  return (
    <div className="faq-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <p className="eyebrow text-gold mb-2">Architectural Clarity</p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight">
            Frequently Asked <em className="gold-text not-italic">Questions</em>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-cream/70 mt-3 max-w-xl mx-auto">
            Everything you need to know about our timber selection, climate engineering, laser site surveys, and turnkey joinery execution.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div
              key={i}
              className="faq-page__item glass rounded-2xl p-6 border border-white/10 hover:border-gold/30 transition-all"
            >
              <h3 className="font-serif text-lg md:text-xl text-cream mb-2 flex items-start gap-3">
                <span className="text-gold font-mono text-sm shrink-0 mt-0.5">0{i + 1}.</span>
                <span>{f.q}</span>
              </h3>
              <p className="text-xs md:text-sm text-cream/70 leading-relaxed pl-7">{f.a}</p>
            </div>
          ))}
        </div>

        {/* Still have questions banner */}
        <div className="mt-16 glass-strong rounded-3xl p-8 border border-[#C5A059]/40 text-center">
          <h2 className="font-serif text-2xl text-cream mb-2">Have a Unique Custom Project Question?</h2>
          <p className="text-xs text-cream/70 max-w-md mx-auto mb-6">
            Speak directly with our chief joiner or technical estimating team.
          </p>
          <div className="faq-page__cta flex justify-center gap-4">
            <Link href="/contact" className="btn btn-gold text-xs">
              Contact Atelier
            </Link>
            <Link href="/book-measurement" className="btn btn-outline text-xs">
              Book Site Laser Survey
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
