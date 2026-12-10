/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { getDiscordAvatarUrl } from "@/lib/lanyard";
import { getLanyardAvatarProxyUrl } from "@/lib/link-preview";
import type { LanyardDiscordUser } from "@/types";

export const dynamic = "force-dynamic";

const SIZE = 128;
const RADIUS = 28; // ~22%, same corner ratio as the activity art on the page

const HEADERS = {
  "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
};

// PNG (not WebP/GIF) because the image renderer only decodes PNG and JPEG.
async function resolveAvatarPngUrl(): Promise<string> {
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(siteConfig.discordUserId)}`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: { discord_user?: LanyardDiscordUser } };
      const user = json.data?.discord_user;
      if (json.success && user) return getDiscordAvatarUrl(user, SIZE).replace(/\.(gif|webp)(?=\?)/, ".png");
    }
  } catch {}
  return getLanyardAvatarProxyUrl(siteConfig.discordUserId);
}

async function loadAvatarDataUri(): Promise<string | null> {
  try {
    const res = await fetch(await resolveAvatarPngUrl(), { next: { revalidate: 300 } });
    const type = res.headers.get("content-type")?.split(";")[0]?.trim();
    if (!res.ok || (type !== "image/png" && type !== "image/jpeg")) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET() {
  const src = await loadAvatarDataUri();
  const tile = { width: SIZE, height: SIZE, borderRadius: RADIUS, display: "flex" } as const;

  return new ImageResponse(
    src ? (
      <div style={tile}>
        <img src={src} width={SIZE} height={SIZE} alt="" style={{ borderRadius: RADIUS, objectFit: "cover" }} />
      </div>
    ) : (
      <div style={{ ...tile, background: "#000", color: "#f4f6f8", alignItems: "center", justifyContent: "center", fontSize: 84, fontWeight: 700 }}>
        h
      </div>
    ),
    { width: SIZE, height: SIZE, headers: HEADERS },
  );
}
