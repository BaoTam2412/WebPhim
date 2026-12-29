const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type TmdbPosterSize = "w342" | "w500" | "w780";
export type TmdbBackdropSize = "w780" | "w1280" | "original";

export function getTmdbPosterUrl(
  posterPath: string | null | undefined,
  size: TmdbPosterSize = "w500",
): string | null {
  if (!posterPath || !posterPath.startsWith("/")) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`;
}

export function getTmdbBackdropUrl(
  backdropPath: string | null | undefined,
  size: TmdbBackdropSize = "w1280",
): string | null {
  if (!backdropPath || !backdropPath.startsWith("/")) {
    return null;
  }
  return `${TMDB_IMAGE_BASE}/${size}${backdropPath}`;
}
