"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import type { RepoEntry } from "@/types";
import { Section } from "./CardPrimitives";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  "C#": "#178600",
  Go: "#00add8",
  Rust: "#dea584",
  Python: "#3572a5",
};

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function timeAgo(iso?: string): string | null {
  const ms = iso ? Date.parse(iso) : NaN;
  if (!Number.isFinite(ms)) return null;
  const sec = (ms - Date.now()) / 1000;
  const [unit, size] = UNITS.find(([, s]) => Math.abs(sec) >= s) ?? ["minute", 60];
  return rtf.format(Math.round(sec / size), unit);
}

function Repo({ repo }: { repo: RepoEntry }) {
  const updated = timeAgo(repo.pushedAt);
  return (
    <a
      href={repo.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/repo block max-w-[60ch] rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-white/30"
    >
      <p className="break-words font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-snow decoration-white/30 underline-offset-4 group-hover/repo:underline sm:text-[28px]">
        {repo.name}
      </p>
      {repo.description && <p className="mt-2 text-[15px] leading-relaxed text-frost">{repo.description}</p>}
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-dusk">
        {repo.language && (
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2 rounded-full" style={{ background: LANGUAGE_COLORS[repo.language] ?? "#a3abb5" }} />
            {repo.language}
          </span>
        )}
        {repo.stars ? <span className="tabular-nums">{repo.stars === 1 ? "1 star" : `${repo.stars} stars`}</span> : null}
        {updated && <span>Updated {updated}</span>}
      </p>
    </a>
  );
}

export function GitHubCard() {
  const gh = siteConfig.socials.github;
  const [repos, setRepos] = useState<readonly RepoEntry[]>(gh.repos);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/github", { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { repos?: RepoEntry[] } | null) => {
        if (Array.isArray(data?.repos) && data.repos.length > 0) setRepos(data.repos);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  return (
    <Section title="Something I built" href={gh.href}>
      <div className="flex flex-col gap-10">
        {repos.map((repo) => (
          <Repo key={repo.name} repo={repo} />
        ))}
      </div>
    </Section>
  );
}
