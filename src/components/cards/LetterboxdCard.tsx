"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import type { FilmEntry } from "@/types";
import { SafeImg, Section } from "./CardPrimitives";

function Film({ film, fallbackHref }: { film: FilmEntry; fallbackHref: string }) {
  return (
    <a
      href={film.href ?? fallbackHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${film.title}${film.year ? ` (${film.year})` : ""}${film.rating ? `, rated ${film.rating}` : ""}`}
      className="group/film flex h-full flex-col rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-4 focus-visible:ring-offset-black"
    >
      <div className="aspect-[2/3] overflow-hidden rounded-md bg-white/[0.04] ring-1 ring-white/10">
        <SafeImg
          src={film.poster}
          alt=""
          loading="lazy"
          className="size-full object-cover"
          fallback={
            <div className="flex size-full items-end p-3">
              <p className="line-clamp-4 font-display text-[15px] font-semibold leading-tight text-frost">{film.title}</p>
            </div>
          }
        />
      </div>
      <p className="mt-3 line-clamp-2 text-[14px] leading-snug text-snow decoration-white/30 underline-offset-4 group-hover/film:underline">
        {film.title}
      </p>
      <p className="mt-auto flex items-baseline justify-between gap-2 pt-1 text-[13px]">
        <span className="font-geist text-[13px] tabular-nums text-dusk">{film.year}</span>
        {film.rating && <span className="truncate tracking-[0.06em] text-frost">{film.rating}</span>}
      </p>
    </a>
  );
}

export function LetterboxdCard() {
  const lb = siteConfig.socials.letterboxd;
  const [films, setFilms] = useState<readonly FilmEntry[]>(lb.recentFilms);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/letterboxd", { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { films?: FilmEntry[] } | null) => {
        if (Array.isArray(data?.films) && data.films.length > 0) setFilms(data.films);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  return (
    <Section title="Recently watched on Letterboxd" href={lb.href}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
        {films.slice(0, 4).map((film, i) => (
          <li key={`${film.title}-${i}`} className="min-w-0">
            <Film film={film} fallbackHref={lb.href} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
