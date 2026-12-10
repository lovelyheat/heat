import type { NextRequest } from "next/server";
import { resolveAppIcon } from "@/lib/discord-apps";

// Redirects to the game's Discord CDN icon so <img src> can point straight here.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const url = await resolveAppIcon(params.get("id"), params.get("name"));
  if (!url) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=3600" } });
  }
  return new Response(null, {
    status: 302,
    headers: { Location: url, "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
