"use client";

import { useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { Hero, SiteFooter } from "./Hero";
import { Snowfall } from "@/components/effects/Snowfall";
import { DiscordCard, GitHubCard, LetterboxdCard } from "@/components/cards";
import { useLanyard } from "@/hooks";
import { siteConfig } from "@/config/site";
import { EASE_OUT_EXPO } from "@/lib/motion";

export function HomeClient() {
  const [snow, setSnow] = useState(true);
  const lanyard = useLanyard(siteConfig.discordUserId);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-background text-foreground">
        <Snowfall enabled={snow} />
        <div className="relative z-10 mx-auto grid max-w-[1080px] grid-cols-1 gap-16 px-5 pb-20 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-20 lg:pb-0">
          <Hero lanyard={lanyard} snow={snow} onToggleSnow={() => setSnow((s) => !s)} />
          {/* One fade for the whole column; the left column carries the load sequence. */}
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-16 lg:py-20"
          >
            <DiscordCard lanyard={lanyard} />
            <GitHubCard />
            <LetterboxdCard />
          </motion.main>
          <footer className="lg:hidden">
            <SiteFooter snow={snow} onToggleSnow={() => setSnow((s) => !s)} />
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
