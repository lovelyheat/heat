"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { motion } from "framer-motion";
import { Snowflake } from "lucide-react";
import { siteConfig } from "@/config/site";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { extractCustomStatus, getDiscordAvatarUrl, getDiscordDecorationUrl } from "@/lib/lanyard";
import { cn } from "@/lib/utils";
import type { LanyardData } from "@/types";
import { DiscordIcon, GitHubIcon, LetterboxdIcon, XIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SafeImg } from "@/components/cards/CardPrimitives";

const { socials } = siteConfig;
// Icons rest muted and take their brand colour on hover; Letterboxd colours its own dots via group-hover.
const LINKS = [
  { ...socials.x, icon: <XIcon />, hover: "group-hover:text-snow" },
  { ...socials.github, icon: <GitHubIcon />, hover: "group-hover:text-snow" },
  { ...socials.letterboxd, icon: <LetterboxdIcon />, hover: "" },
  { ...socials.discord, icon: <DiscordIcon />, hover: "group-hover:text-[#5865f2]" },
];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease: EASE_OUT_EXPO },
});

interface HeroProps {
  lanyard: LanyardData | null;
  snow: boolean;
  onToggleSnow: () => void;
}

export function Hero({ lanyard, snow, onToggleSnow }: HeroProps) {
  const user = lanyard?.discord_user;
  const avatarUrl = user ? getDiscordAvatarUrl(user, 256) : null;
  const decorationUrl = user ? getDiscordDecorationUrl(user, 256) : null;
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const custom = extractCustomStatus(lanyard);

  return (
    <header className="flex flex-col justify-between gap-10 pt-16 lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:py-20">
      <div>
        {/* The avatar sits on the baseline before the name, sized in em so it scales with the wordmark. */}
        <h1 className="font-display text-[clamp(4.5rem,16vw,6.5rem)] font-bold leading-[0.8] tracking-[-0.055em] text-snow" aria-label={siteConfig.name}>
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.5 }}
            className="relative mr-[0.12em] inline-block size-[0.69em] origin-bottom align-baseline"
          >
            {avatarUrl && brokenSrc !== avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                decoding="async"
                onError={() => setBrokenSrc(avatarUrl)}
                className="size-full rounded-full bg-white/[0.06] object-cover"
              />
            ) : (
              <span className="block size-full rounded-full bg-white/[0.08] motion-safe:animate-pulse" />
            )}
            {decorationUrl && (
              <img
                key={decorationUrl}
                src={decorationUrl}
                alt=""
                decoding="async"
                onError={(e) => (e.currentTarget.style.display = "none")}
                className="pointer-events-none absolute left-1/2 top-1/2 size-[120%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
              />
            )}
          </motion.span>
          {[...siteConfig.name].map((ch, i) => (
            <motion.span key={i} aria-hidden="true" className="inline-block" {...rise(0.05 + i * 0.06)}>
              {ch}
            </motion.span>
          ))}
        </h1>

        {/* Discord custom status doubles as a live bio line. */}
        {custom && (
          <motion.p {...rise(0.35)} className="mt-5 flex max-w-[28ch] items-center gap-2 text-[17px] leading-snug text-frost">
            <SafeImg src={custom.customEmojiUrl} alt={custom.customEmojiAlt ? `:${custom.customEmojiAlt}:` : ""} className="size-5 shrink-0 object-contain" />
            {custom.unicodeEmoji && <span className="shrink-0">{custom.unicodeEmoji}</span>}
            {custom.text && <span>{custom.text}</span>}
          </motion.p>
        )}

        <ul className="mt-10 grid grid-cols-2 gap-x-4 lg:grid-cols-1" aria-label="Elsewhere">
          {LINKS.map((link, i) => (
            <motion.li key={link.name} {...rise(0.45 + i * 0.05)}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2 text-[17px] text-frost outline-none transition-colors duration-300 hover:text-snow focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <span className={cn("flex size-5 shrink-0 items-center justify-center text-dusk transition-colors duration-300 [&_svg]:size-5", link.hover)}>
                  {link.icon}
                </span>
                {link.name}
              </a>
            </motion.li>
          ))}
        </ul>
      </div>

      <motion.div {...rise(0.6)} className="hidden lg:block">
        <SiteFooter snow={snow} onToggleSnow={onToggleSnow} />
      </motion.div>
    </header>
  );
}

/** © + snow toggle: bottom of the sticky column on desktop, end of the page on mobile. */
export function SiteFooter({ snow, onToggleSnow }: Pick<HeroProps, "snow" | "onToggleSnow">) {
  return (
    <div className="flex items-center justify-between gap-4 text-[14px] text-dusk">
      <span className="font-geist text-[14px]">
        © {siteConfig.name} {siteConfig.year}
      </span>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            onClick={onToggleSnow}
            aria-label={snow ? "Turn snow off" : "Turn snow on"}
            aria-pressed={snow}
            className={cn(snow ? "text-snow" : "text-dusk")}
          >
            <motion.span animate={{ rotate: snow ? 0 : 60 }} transition={{ duration: 0.6, ease: EASE_OUT_EXPO }} className="flex">
              <Snowflake aria-hidden="true" />
            </motion.span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>{snow ? "snow off" : "snow on"}</TooltipContent>
      </Tooltip>
    </div>
  );
}
