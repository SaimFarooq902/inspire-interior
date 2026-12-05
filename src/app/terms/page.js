import Link from "next/link";

export const metadata = {
  title: "Terms of Custom Woodwork Orders — INSPIRE INTERIORS",
  description: "Terms and conditions governing bespoke joinery manufacturing, site measurement, delivery, and warranty.",
};

export default function TermsPage() {
  return (
    <div className="legal-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-3xl mx-auto space-y-6 text-xs text-cream/75 leading-relaxed">
        <p className="eyebrow text-gold">Legal Documentation</p>
        <h1 className="font-serif text-3xl md:text-4xl text-cream tracking-tight">Terms of Custom Order</h1>
        <p className="text-[11px] text-cream/50">Last Updated: November 2026</p>

        <section className="space-y-2 pt-4 border-t border-white/10">
          <h2 className="font-serif text-lg text-cream">1. Custom Made-to-Order Nature</h2>
          <p>
            All architectural doors, kitchen cabinetry, and custom furniture pieces produced by INSPIRE INTERIORS are bespoke commissions manufactured to client-specified dimensions, timber selections, and finishes. Production commences upon signed shop drawings and agreed initial commercial terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg text-cream">2. Indicative Estimates and Formal Quotes</h2>
          <p>
            Online pricing generated through our live calculator constitutes an indicative estimate based on standard rate tables. The final authoritative binding price is established in a formal Bill of Quantities (BoQ) following site laser verification and subframe structural review.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg text-cream">3. Site Readiness &amp; Handover</h2>
          <p>
            Turnkey installation requires that finished floor levels (FFL) and structural wall openings are clear, plumb, and free of moisture or wet construction trades. Any deviations discovered on site will be documented by our survey team.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg text-cream">4. 10-Year Structural Warranty</h2>
          <p>
            INSPIRE INTERIORS warrants all solid timber door leaves and structural frames against core delamination, joint rupture, or timber warping resulting from defective manufacturing for ten (10) years from the date of final delivery. Surface finishes and moving mechanical hardware carry a five (5) year warranty.
          </p>
        </section>

        <div className="pt-6">
          <Link href="/" className="btn btn-outline text-xs">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
