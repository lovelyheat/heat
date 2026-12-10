import type { FilmEntry, RepoEntry } from "@/types";

export type { FilmEntry, RepoEntry };

export const siteConfig = {
  name: "heat",
  url: "https://heat.rest",
  discordUserId: "511514178788392990",
  socials: {
    x: {
      name: "X",
      handle: "@rtnangl",
      href: "https://x.com/rtnangl",
    },
    letterboxd: {
      name: "Letterboxd",
      handle: "lovelyheat",
      href: "https://letterboxd.com/lovelyheat",
      filmsLogged: null as number | null,
      recentFilms: [
        {
          title: "The Invite",
          year: "2026",
          rating: "★★★½",
          href: "https://letterboxd.com/lovelyheat/film/the-invite-2026/",
          poster:
            "https://a.ltrbxd.com/resized/film-poster/8/5/4/8/3/1/854831-the-invite-2026-0-600-0-900-crop.jpg?v=ee72905e48",
        },
        {
          title: "Other Mommy",
          year: "2026",
          rating: "★★½",
          href: "https://letterboxd.com/lovelyheat/film/other-mommy/",
          poster:
            "https://a.ltrbxd.com/resized/film-poster/1/2/8/4/4/8/0/1284480-other-mommy-0-600-0-900-crop.jpg?v=297427826f",
        },
        {
          title: "The Hunger Games",
          year: "2012",
          rating: "★★★",
          href: "https://letterboxd.com/lovelyheat/film/the-hunger-games/",
          poster:
            "https://a.ltrbxd.com/resized/sm/upload/x3/tw/wu/z4/vAkjFEm76Lu5hSevquxPgQ91OtI-0-600-0-900-crop.jpg?v=f4bfaf16df",
        },
        {
          title: "Resident Evil",
          year: "2026",
          rating: "★★★½",
          href: "https://letterboxd.com/lovelyheat/film/resident-evil-2026/",
          poster:
            "https://a.ltrbxd.com/resized/film-poster/1/3/0/2/7/1/7/1302717-untitled-resident-evil-reboot-0-600-0-900-crop.jpg?v=a688bf1bc7",
        },
      ] satisfies FilmEntry[],
    },
    discord: {
      name: "Discord",
      handle: "lovelyheat",
      displayTag: "@lovelyheat",
      href: "https://discord.com/users/511514178788392990",
    },
    github: {
      name: "GitHub",
      handle: "lovelyheat",
      href: "https://github.com/lovelyheat",
      // Hand-picked; live stars/language/last push come from /api/github, these are the offline fallback.
      repos: [
        {
          name: "league-account-switcher",
          description: "One-click League of Legends account switching for Windows.",
          language: "C#",
          stars: null,
          href: "https://github.com/lovelyheat/league-account-switcher",
        },
      ] satisfies RepoEntry[],
    },
  },
  year: "2026",
} as const;
