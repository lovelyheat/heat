"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import type { LanyardData } from "@/types";
import { extractRichActivities } from "@/lib/lanyard";
import { Section } from "./CardPrimitives";
import { Presence } from "./DiscordPresence";

export function DiscordCard({ lanyard }: { lanyard: LanyardData | null }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activities = extractRichActivities(lanyard);
  const found = activities.findIndex((a) => a.id === selectedId);
  const idx = found === -1 ? 0 : found;

  return (
    <Section title="Now on Discord" href={siteConfig.socials.discord.href}>
      <Presence lanyard={lanyard} activities={activities} idx={idx} onSelect={setSelectedId} />
    </Section>
  );
}
