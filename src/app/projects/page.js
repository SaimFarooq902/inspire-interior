import { prisma } from "@/lib/prisma";
import { safeDbRead } from "@/lib/safeDbRead";
import ProjectsClient from "./ProjectsClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Project Portfolio — Inspire Interiors" };

export default async function ProjectsPage() {
  const projects = await safeDbRead(() => prisma.project.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }), []);
  const tags = ["Residential", "Residential", "Commercial"];
  const withTags = projects.map((p, i) => ({ ...p, tags: p.desc + " " + (tags[i % tags.length]) }));
  return (
    <div className="projects-page pt-32 pb-24 px-6 lg:px-10 bg-espresso min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 max-w-2xl">
          <p className="eyebrow mb-3">Portfolio</p>
          <h1 className="display text-3xl sm:text-4xl md:text-6xl mb-4">Homes we have <em className="gold-text not-italic">shaped</em></h1>
          <p className="text-xs sm:text-sm text-cream/60">Before-and-after transformations from across the Emirates. Click any image for the fullscreen gallery.</p>
        </div>
        <ProjectsClient projects={withTags} />
      </div>
    </div>
  );
}
