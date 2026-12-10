import type { RepoEntry } from "@/types";

export async function fetchRepo(owner: string, name: string): Promise<RepoEntry> {
  const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
  const repo = await res.json();
  return {
    name: repo.name,
    description: repo.description ?? "",
    language: repo.language ?? null,
    stars: typeof repo.stargazers_count === "number" ? repo.stargazers_count : null,
    href: repo.html_url,
    pushedAt: repo.pushed_at,
  };
}
