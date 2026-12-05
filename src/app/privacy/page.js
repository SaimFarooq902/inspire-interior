import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — INSPIRE INTERIORS",
  description: "Official privacy practices, customer data handling, and measurement booking confidentiality policy.",
};

export default function PrivacyPage() {
  return (
    <div className="legal-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-3xl mx-auto space-y-6 text-xs text-cream/75 leading-relaxed">
        <p className="eyebrow text-gold">Legal Documentation</p>
        <h1 className="font-serif text-3xl md:text-4xl text-cream tracking-tight">Privacy Policy</h1>
        <p className="text-[11px] text-cream/50">Last Updated: November 2026</p>

        <section className="space-y-2 pt-4 border-t border-white/10">
          <h2 className="font-serif text-lg text-cream">1. Information We Collect</h2>
          <p>
            When you request a quotation, book a site measurement, or communicate via our WhatsApp service, INSPIRE INTERIORS collects relevant business and residential project contact details: your name, phone number, email address, city, country, and architectural site coordinates.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg text-cream">2. Purpose of Processing</h2>
          <p>
            Your information is used strictly to prepare architectural Bill of Quantities (BoQs), coordinate physical site laser measurements with our technical surveyors, deliver crated joinery, and manage post-installation structural warranty records. We never sell your personal information to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg text-cream">3. Attribution and Analytics</h2>
          <p>
            We capture campaign attribution parameters (such as UTM source and referrer tags) solely to understand which advertising channels or design platforms brought you to our atelier. This data is processed securely on our server systems.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg text-cream">4. Data Security and Retention</h2>
          <p>
            Architectural drawings, CAD files, and client project records are maintained on secured databases with role-based administrative permissions. You may request deletion or export of your customer data at any time by contacting hello@inspireinteriors.ae.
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
