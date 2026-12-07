import { NextResponse } from "next/server";

// This diagnostic endpoint reads request headers and must only run on request.
export const dynamic = "force-dynamic";

export async function GET(request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

  return NextResponse.json({ ip });
}
