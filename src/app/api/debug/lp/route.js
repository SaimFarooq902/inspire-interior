import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// This diagnostic endpoint queries the deployment database at request time.
// Do not execute it while Next.js is collecting static pages during a build.
export const dynamic = "force-dynamic";

export async function GET(req) {
  // Simulate the exact page params Next 14 gives for /uae under [region]/[[...slug]]
  const variants = {
    optional_catchall_empty: { region: "uae", slug: undefined },
    optional_catchall_array: { region: "uae", slug: ["uae"] },
    root_only: { slug: ["uae"] },
  };
  const out = {};
  for (const [k, p] of Object.entries(variants)) {
    const raw = p.slug;
    const key = (Array.isArray(raw) ? raw : [raw]).filter(Boolean).join("/");
    const page = await prisma.landingPage.findUnique({ where: { slug: key } });
    out[k] = { key, found: !!page };
  }
  return NextResponse.json(out);
}
