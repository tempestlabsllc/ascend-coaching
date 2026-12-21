import { NextResponse } from "next/server";
import { getFollowerCounts } from "@/social";

export const dynamic = "force-dynamic";

// The CDN caches this for 5 minutes, so Instagram and TikTok are asked at most that often,
// not on every visit.
export async function GET() {
  const counts = await getFollowerCounts();
  return NextResponse.json(counts, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
