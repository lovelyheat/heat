"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Music } from "lucide-react";
import type { LanyardData, RichPresenceItem } from "@/types";
import { formatMmSs, getActivityAssetUrl, getActivityIconUrl } from "@/lib/lanyard";
import { useNow } from "@/hooks";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SafeImg, linkReset } from "./CardPrimitives";

interface ActivityView {
  verb: string;
  title: string;
  /** Where it's happening ("Spotify", "Apple Music", "Xbox"); lets the compact list read "Minecraft on Xbox". */
  source?: string;
  lines: string[];
  art: string | null;
  artFallback: string | null;
  artLabel?: string;
  badge: string | null;
  badgeLabel?: string;
  href?: string;
  start?: number;
  end?: number;
  initial: React.ReactNode;
}

const PLATFORM: Record<string, string> = {
  xbox: "Xbox",
  ps4: "PlayStation",
  ps5: "PlayStation",
  ios: "mobile",
  android: "mobile",
};

// Some RPC clients send unix seconds instead of ms; anything before 2001 in ms is really seconds.
const toMs = (n: unknown): number | undefined =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? (n < 1e12 ? n * 1000 : n) : undefined;

/** One shape for Spotify, games, music/video apps (Apple Music, YouTube, Crunchyroll…) and streams. */
function toView(item: RichPresenceItem): ActivityView {
  if (item.kind === "spotify") {
    const s = item.spotify;
    return {
      verb: "Listening on Spotify",
      title: s.song,
      source: "Spotify",
      lines: [s.artist?.replaceAll("; ", ", "), s.album].filter((l): l is string => Boolean(l)),
      art: s.album_art_url || null,
      artFallback: null,
      artLabel: s.album,
      badge: null,
      href: s.track_id ? `https://open.spotify.com/track/${encodeURIComponent(s.track_id)}` : undefined,
      start: toMs(s.timestamps?.start),
      end: toMs(s.timestamps?.end),
      initial: <Music className="size-1/3" />,
    };
  }

  const a = item.activity;
  const [cur, max] = a.party?.size ?? [];
  const party = typeof cur === "number" && typeof max === "number" && max > 0 ? `${cur} of ${max}` : null;
  const state = [a.state, party && (a.state ? `(${party})` : party)].filter(Boolean).join(" ");
  // Media apps put the actual song/show in `details`; the app name reads better as "Listening on Apple Music".
  const media = (a.type === 2 || a.type === 3) && a.details;
  const source = media ? a.name : a.platform ? PLATFORM[a.platform] : undefined;
  const base = a.type === 2 ? "Listening" : a.type === 3 ? "Watching" : a.type === 1 ? "Streaming" : a.type === 5 ? "Competing" : "Playing";
  const verb = source ? `${base} on ${source}` : a.type === 2 ? "Listening to" : a.type === 5 ? "Competing in" : base;

  return {
    verb,
    title: media ? (a.details as string) : a.name,
    source,
    lines: (media ? [state] : [a.details ?? "", state]).filter(Boolean),
    art: getActivityAssetUrl(a, "large"),
    artFallback: getActivityIconUrl(a),
    artLabel: a.assets?.large_text,
    badge: getActivityAssetUrl(a, "small"),
    badgeLabel: a.assets?.small_text,
    href: a.type === 1 && a.url?.startsWith("https://") ? a.url : undefined,
    start: toMs(a.timestamps?.start),
    end: toMs(a.timestamps?.end),
    initial: a.name.charAt(0).toUpperCase(),
  };
}

const artFrame = "size-full rounded-[22%] object-cover ring-1 ring-white/10";

function Art({ view, className }: { view: ActivityView; className: string }) {
  const placeholder = (
    <span aria-hidden="true" className={cn(artFrame, "flex items-center justify-center bg-white/[0.05] font-display font-semibold text-frost")}>
      {view.initial}
    </span>
  );
  return (
    <div className={cn("relative shrink-0", className)}>
      {/* asset art → app icon (by id, then by game name) → initial */}
      <SafeImg
        src={view.art}
        alt={view.artLabel ?? ""}
        title={view.artLabel}
        className={artFrame}
        fallback={<SafeImg src={view.artFallback} alt="" className={artFrame} fallback={placeholder} />}
      />
    </div>
  );
}

function Timeline({ start, end }: { start?: number; end?: number }) {
  const now = useNow(start !== undefined || end !== undefined);
  const meta = "text-[13px] tabular-nums text-dusk";

  if (start !== undefined && end !== undefined && end > start) {
    const total = end - start;
    const elapsed = Math.min(Math.max(0, now - start), total);
    return (
      <div className={cn("mt-4 flex items-center gap-3", meta)}>
        <span>{formatMmSs(elapsed)}</span>
        <span className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-white/15">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-snow transition-[width] duration-1000 ease-linear"
            style={{ width: `${(elapsed / total) * 100}%` }}
          />
        </span>
        <span>{formatMmSs(total)}</span>
      </div>
    );
  }
  if (start !== undefined) return <p className={cn("mt-3", meta)}>{formatMmSs(now - start)} elapsed</p>;
  if (end !== undefined) return <p className={cn("mt-3", meta)}>{formatMmSs(end - now)} left</p>;
  return null;
}

function Primary({ view }: { view: ActivityView }) {
  return (
    <div className="flex items-start gap-5">
      <div className="relative">
        <Art view={view} className="size-20 sm:size-24" />
        <SafeImg
          src={view.badge}
          alt={view.badgeLabel ?? ""}
          title={view.badgeLabel}
          className="absolute -bottom-1.5 -right-1.5 size-7 rounded-full object-cover ring-[3px] ring-black"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] text-frost">{view.verb}</p>
        <p className="mt-1 line-clamp-2 break-words font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-snow sm:text-[28px]">
          {view.href ? (
            <a href={view.href} target="_blank" rel="noopener noreferrer" className={linkReset}>
              {view.title}
            </a>
          ) : (
            view.title
          )}
        </p>
        {view.lines.map((line, i) => (
          <p key={i} className={cn("mt-1 truncate text-[15px]", i === 0 ? "text-frost" : "text-dusk")}>
            {line}
          </p>
        ))}
        <Timeline start={view.start} end={view.end} />
      </div>
    </div>
  );
}

export function Presence({
  lanyard,
  activities,
  idx,
  onSelect,
}: {
  lanyard: LanyardData | null;
  activities: RichPresenceItem[];
  idx: number;
  onSelect: (id: string) => void;
}) {
  if (!lanyard) {
    return (
      <div aria-hidden="true" className="flex gap-5 motion-safe:animate-pulse">
        <div className="size-20 rounded-[22%] bg-white/[0.05] sm:size-24" />
        <div className="flex-1 space-y-3 pt-1">
          <div className="h-3 w-24 rounded-full bg-white/[0.05]" />
          <div className="h-6 w-48 rounded-full bg-white/[0.06]" />
        </div>
      </div>
    );
  }
  const item = activities[idx];
  if (!item) return <p className="text-[15px] text-dusk">Not playing anything.</p>;
  const others = activities.filter((a) => a.id !== item.id);

  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={item.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        >
          <Primary view={toView(item)} />
        </motion.div>
      </AnimatePresence>

      {others.length > 0 && (
        <ul className="mt-6 flex flex-col gap-1.5 sm:pl-[116px]" aria-label="Also on Discord">
          {others.map((other) => {
            const view = toView(other);
            return (
              <li key={other.id}>
                <button
                  type="button"
                  onClick={() => onSelect(other.id)}
                  aria-label={`Show ${view.verb.toLowerCase()} ${view.title}`}
                  className="-mx-1.5 flex max-w-full cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 text-left text-[14px] text-frost outline-none transition-colors hover:text-snow focus-visible:ring-2 focus-visible:ring-white/30"
                >
                  <Art view={view} className="size-6" />
                  <span className="truncate">
                    <span className="text-snow">{view.title}</span>
                    {view.source && ` on ${view.source}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
