import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { fetchRepo } from "@/lib/github";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
};

export async function GET() {
  const { handle, repos } = siteConfig.socials.github;
  const results = await Promise.allSettled(repos.map((repo) => fetchRepo(handle, repo.name)));
  // Per-repo fallback: a renamed/private repo or rate limit keeps the curated entry instead of blanking the card.
  const live = repos.map((repo, i) => {
    const result = results[i];
    return result.status === "fulfilled" ? result.value : repo;
  });
  return NextResponse.json({ repos: live }, { headers: CACHE_HEADERS });
}
