import ProjectBoQManager from "@/components/ProjectBoQManager";

export const metadata = {
  title: "Multi-Room Bill of Quantities (BoQ) — INSPIRE INTERIORS",
  description: "Consolidated multi-room woodwork schedule for villas, penthouses, and architectural residential projects across Pakistan, Saudi Arabia, the UAE, and worldwide.",
};

export default function BoQPage() {
  return (
    <div className="boq-page pt-28 pb-24 px-6 lg:px-10 bg-[#17110E] min-h-screen text-[#F7F3EE]">
      <div className="max-w-7xl mx-auto">
        <ProjectBoQManager />
      </div>
    </div>
  );
}
