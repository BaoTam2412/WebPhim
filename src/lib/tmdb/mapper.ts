import type { CatalogItem, MediaKind } from "@/lib/providers/contracts";
import type { TmdbMovieItem, TmdbTrendingItem, TmdbTvItem } from "./schemas";

interface LocalizedFields {
  title: string;
  originalTitle: string;
  overview: string;
  releaseDate: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number | null;
  genreIds: number[];
}

function mergeLocalizedItem(
  id: number,
  mediaType: MediaKind,
  vi: LocalizedFields,
  en?: LocalizedFields,
): CatalogItem {
  const viTitle = vi.title.trim();
  const enTitle = en?.title.trim() ?? "";
  const originalTitle = (vi.originalTitle || en?.originalTitle || enTitle || viTitle).trim();
  const titleVi = viTitle || enTitle || originalTitle || "Chưa rõ tên phim";

  const viOverview = vi.overview.trim();
  const enOverview = en?.overview.trim() ?? "";

  let overview = "";
  let overviewLanguage: CatalogItem["overviewLanguage"] = "none";

  if (viOverview.length > 0) {
    overview = viOverview;
    overviewLanguage = "vi";
  } else if (enOverview.length > 0) {
    overview = enOverview;
    overviewLanguage = "en";
  }

  return {
    id,
    mediaType,
    titleVi,
    originalTitle: originalTitle || titleVi,
    overview,
    overviewLanguage,
    releaseDate: vi.releaseDate ?? en?.releaseDate ?? null,
    posterPath: vi.posterPath ?? en?.posterPath ?? null,
    backdropPath: vi.backdropPath ?? en?.backdropPath ?? null,
    voteAverage: vi.voteAverage ?? en?.voteAverage ?? null,
    genreIds: vi.genreIds.length > 0 ? vi.genreIds : (en?.genreIds ?? []),
    // Metadata alone never establishes stream playability.
    isPlayable: false,
  };
}

export function mapTmdbMoviesWithFallback(
  viItems: TmdbMovieItem[],
  enItems: TmdbMovieItem[],
): CatalogItem[] {
  const enById = new Map<number, TmdbMovieItem>(enItems.map((item) => [item.id, item]));

  return viItems.map((item) => {
    const fallback = enById.get(item.id);
    return mergeLocalizedItem(
      item.id,
      "movie",
      {
        title: item.title,
        originalTitle: item.original_title,
        overview: item.overview,
        releaseDate: item.release_date ?? null,
        posterPath: item.poster_path ?? null,
        backdropPath: item.backdrop_path ?? null,
        voteAverage: item.vote_average ?? null,
        genreIds: item.genre_ids,
      },
      fallback
        ? {
            title: fallback.title,
            originalTitle: fallback.original_title,
            overview: fallback.overview,
            releaseDate: fallback.release_date ?? null,
            posterPath: fallback.poster_path ?? null,
            backdropPath: fallback.backdrop_path ?? null,
            voteAverage: fallback.vote_average ?? null,
            genreIds: fallback.genre_ids,
          }
        : undefined,
    );
  });
}

export function mapTmdbTvWithFallback(
  viItems: TmdbTvItem[],
  enItems: TmdbTvItem[],
): CatalogItem[] {
  const enById = new Map<number, TmdbTvItem>(enItems.map((item) => [item.id, item]));

  return viItems.map((item) => {
    const fallback = enById.get(item.id);
    return mergeLocalizedItem(
      item.id,
      "tv",
      {
        title: item.name,
        originalTitle: item.original_name,
        overview: item.overview,
        releaseDate: item.first_air_date ?? null,
        posterPath: item.poster_path ?? null,
        backdropPath: item.backdrop_path ?? null,
        voteAverage: item.vote_average ?? null,
        genreIds: item.genre_ids,
      },
      fallback
        ? {
            title: fallback.name,
            originalTitle: fallback.original_name,
            overview: fallback.overview,
            releaseDate: fallback.first_air_date ?? null,
            posterPath: fallback.poster_path ?? null,
            backdropPath: fallback.backdrop_path ?? null,
            voteAverage: fallback.vote_average ?? null,
            genreIds: fallback.genre_ids,
          }
        : undefined,
    );
  });
}

export function mapTmdbTrendingWithFallback(
  viItems: TmdbTrendingItem[],
  enItems: TmdbTrendingItem[],
): CatalogItem[] {
  const enByKey = new Map<string, TmdbTrendingItem>();
  for (const item of enItems) {
    if (item.media_type === "movie" || item.media_type === "tv") {
      enByKey.set(`${item.media_type}:${item.id}`, item);
    }
  }

  const mapped: CatalogItem[] = [];

  for (const item of viItems) {
    if (item.media_type !== "movie" && item.media_type !== "tv") {
      continue;
    }
    const fallback = enByKey.get(`${item.media_type}:${item.id}`);
    const isMovie = item.media_type === "movie";

    mapped.push(
      mergeLocalizedItem(
        item.id,
        item.media_type,
        {
          title: (isMovie ? item.title : item.name) ?? "",
          originalTitle: (isMovie ? item.original_title : item.original_name) ?? "",
          overview: item.overview,
          releaseDate: (isMovie ? item.release_date : item.first_air_date) ?? null,
          posterPath: item.poster_path ?? null,
          backdropPath: item.backdrop_path ?? null,
          voteAverage: item.vote_average ?? null,
          genreIds: item.genre_ids,
        },
        fallback
          ? {
              title: (isMovie ? fallback.title : fallback.name) ?? "",
              originalTitle: (isMovie ? fallback.original_title : fallback.original_name) ?? "",
              overview: fallback.overview,
              releaseDate: (isMovie ? fallback.release_date : fallback.first_air_date) ?? null,
              posterPath: fallback.poster_path ?? null,
              backdropPath: fallback.backdrop_path ?? null,
              voteAverage: fallback.vote_average ?? null,
              genreIds: fallback.genre_ids,
            }
          : undefined,
      ),
    );
  }

  return mapped;
}

export function selectFeaturedHero(items: CatalogItem[]): CatalogItem | null {
  const withBackdropAndOverview = items.find(
    (item) => item.backdropPath !== null && item.overview.trim().length > 0,
  );
  if (withBackdropAndOverview) {
    return withBackdropAndOverview;
  }

  const withBackdrop = items.find((item) => item.backdropPath !== null);
  return withBackdrop ?? items[0] ?? null;
}
