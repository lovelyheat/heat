export interface FilmEntry {
  title: string;
  year: string;
  rating: string;
  director?: string;
  href?: string;
  poster?: string;
}

export interface RepoEntry {
  name: string;
  description: string;
  language: string | null;
  stars: number | null;
  href: string;
  pushedAt?: string;
}
