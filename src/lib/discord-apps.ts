const SNOWFLAKE = /^\d{17,20}$/;
const ICON_HASH = /^[a-f0-9]{32}$/;
const DAY_MS = 86_400_000;
const RETRY_MS = 600_000;

type IconRef = { id: string; icon: string };

const iconUrl = ({ id, icon }: IconRef) => `https://cdn.discordapp.com/app-icons/${id}/${icon}.png?size=256`;

// shortcut: the detectable list (~13 MB) lives in process memory for a day; fine for the single standalone server, move to a KV if this ever scales out.
let detectable: { loadedAt: number; byName: Promise<Map<string, IconRef>> } | null = null;

function detectableByName(): Promise<Map<string, IconRef>> {
  if (detectable && Date.now() - detectable.loadedAt < DAY_MS) return detectable.byName;

  const entry = {
    loadedAt: Date.now(),
    byName: fetch("https://discord.com/api/v10/applications/detectable", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`detectable ${res.status}`))))
      .then((apps: { id: string; name: string; icon_hash?: string | null; aliases?: string[] }[]) => {
        const map = new Map<string, IconRef>();
        for (const app of apps) {
          if (!SNOWFLAKE.test(app.id) || !app.icon_hash || !ICON_HASH.test(app.icon_hash)) continue;
          for (const name of [app.name, ...(app.aliases ?? [])]) {
            const key = name.trim().toLowerCase();
            if (!map.has(key)) map.set(key, { id: app.id, icon: app.icon_hash });
          }
        }
        return map;
      })
      .catch(() => {
        entry.loadedAt = Date.now() - DAY_MS + RETRY_MS; // Discord hiccup: retry in 10 minutes, not on every request.
        return new Map<string, IconRef>();
      }),
  };
  detectable = entry;
  return entry.byName;
}

async function iconFromRpc(id: string): Promise<string | null> {
  try {
    const res = await fetch(`https://discord.com/api/v10/applications/${id}/rpc`, { next: { revalidate: 86_400 } });
    if (!res.ok) return null;
    const app: { icon?: unknown } = await res.json();
    return typeof app.icon === "string" && ICON_HASH.test(app.icon) ? iconUrl({ id, icon: app.icon }) : null;
  } catch {
    return null;
  }
}

/** Application id first (verified apps, RPC games), then detectable-game name (console/detected games with no id or no icon). */
export async function resolveAppIcon(id: string | null, name: string | null): Promise<string | null> {
  if (id && SNOWFLAKE.test(id)) {
    const fromRpc = await iconFromRpc(id);
    if (fromRpc) return fromRpc;
  }
  const key = name?.trim().toLowerCase();
  if (!key || key.length > 128) return null;
  const hit = (await detectableByName()).get(key);
  return hit ? iconUrl(hit) : null;
}
