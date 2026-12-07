export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { safeDbRead } from "@/lib/safeDbRead";
import ContactClient from "./ContactClient";

export const metadata = { title: "Contact & Consultation — Inspire Interiors" };

export default async function ContactPage() {
  const rows = await safeDbRead(() => prisma.siteContent.findMany(), []);
  const info = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return (
    <div className="contact-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 max-w-2xl">
          <p className="eyebrow mb-3">Contact</p>
          <h1 className="display text-4xl md:text-6xl mb-4">Begin the <em className="gold-text not-italic">conversation</em></h1>
        </div>
        <ContactClient info={info} />
      </div>
    </div>
  );
}
