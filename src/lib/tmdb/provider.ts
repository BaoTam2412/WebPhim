import type { z } from "zod";
import type { HomeCatalogData, MovieMetadataProvider } from "@/lib/providers/contracts";
import {
  mapTmdbMoviesWithFallback,
  mapTmdbTrendingWithFallback,
  mapTmdbTvWithFallback,
  selectFeaturedHero,
} from "./mapper";
import {
  tmdbMovieListResponseSchema,
  tmdbTrendingListResponseSchema,
  tmdbTvListResponseSchema,
} from "./schemas";

const TMDB_API_BASE = "https://api.themoviedb.org/3";
const HOME_REVALIDATE_SECONDS = 3600;
const REQUEST_TIMEOUT_MS = 10_000;

export class TmdbProviderError extends Error {
  readonly code: "MISSING_TOKEN" | "HTTP_ERROR" | "VALIDATION_ERROR" | "NETWORK_ERROR";
  readonly status?: number;

  constructor(
    code: TmdbProviderError["code"],
    message: string,
    status?: number,
  ) {
    super(message);
    this.name = "TmdbProviderError";
    this.code = code;
    this.status = status;
  }
}

function getTmdbAccessToken(): string | null {
  const raw = process.env.TMDB_API_READ_ACCESS_TOKEN;
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function fetchTmdbJson<TSchema extends z.ZodTypeAny>(
  endpoint: string,
  schema: TSchema,
  token: string,
  tags: string[],
): Promise<z.infer<TSchema>> {
  const url = `${TMDB_API_BASE}${endpoint}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      next: {
        revalidate: HOME_REVALIDATE_SECONDS,
        tags,
      },
    });

    if (!response.ok) {
      throw new TmdbProviderError(
        "HTTP_ERROR",
        `TMDB trả về mã lỗi HTTP ${response.status}.`,
        response.status,
      );
    }

    const json: unknown = await response.json();
    const parsed = schema.safeParse(json);

    if (!parsed.success) {
      throw new TmdbProviderError(
        "VALIDATION_ERROR",
        "Dữ liệu trả về từ TMDB không khớp định dạng mong đợi.",
      );
    }

    return parsed.data;
  } catch (error) {
    if (error instanceof TmdbProviderError) {
      throw error;
    }
    throw new TmdbProviderError(
      "NETWORK_ERROR",
      "Không thể kết nối tới máy chủ TMDB. Vui lòng thử lại sau.",
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchOptionalFallback<TSchema extends z.ZodTypeAny>(
  endpoint: string,
  schema: TSchema,
  token: string,
  tags: string[],
): Promise<z.infer<TSchema> | null> {
  try {
    return await fetchTmdbJson(endpoint, schema, token, tags);
  } catch {
    return null;
  }
}

export class TmdbMetadataProvider implements MovieMetadataProvider {
  readonly providerName = "tmdb";

  isConfigured(): boolean {
    return getTmdbAccessToken() !== null;
  }

  async getHomeCatalog(): Promise<HomeCatalogData> {
    const token = getTmdbAccessToken();
    if (!token) {
      throw new TmdbProviderError(
        "MISSING_TOKEN",
        "Chưa cấu hình TMDB_API_READ_ACCESS_TOKEN trên máy chủ.",
      );
    }

    const tags = ["tmdb-catalog", "tmdb-home"];

    const [
      trendingVi,
      trendingEn,
      nowPlayingVi,
      nowPlayingEn,
      popularTvVi,
      popularTvEn,
      topRatedVi,
      topRatedEn,
    ] = await Promise.all([
      fetchTmdbJson("/trending/all/week?language=vi-VN&page=1", tmdbTrendingListResponseSchema, token, tags),
      fetchOptionalFallback("/trending/all/week?language=en-US&page=1", tmdbTrendingListResponseSchema, token, tags),
      fetchTmdbJson("/movie/now_playing?language=vi-VN&page=1", tmdbMovieListResponseSchema, token, tags),
      fetchOptionalFallback("/movie/now_playing?language=en-US&page=1", tmdbMovieListResponseSchema, token, tags),
      fetchTmdbJson("/tv/popular?language=vi-VN&page=1", tmdbTvListResponseSchema, token, tags),
      fetchOptionalFallback("/tv/popular?language=en-US&page=1", tmdbTvListResponseSchema, token, tags),
      fetchTmdbJson("/movie/top_rated?language=vi-VN&page=1", tmdbMovieListResponseSchema, token, tags),
      fetchOptionalFallback("/movie/top_rated?language=en-US&page=1", tmdbMovieListResponseSchema, token, tags),
    ]);

    const trendingAll = mapTmdbTrendingWithFallback(
      trendingVi.results,
      trendingEn?.results ?? [],
    ).slice(0, 14);

    const nowPlayingMovies = mapTmdbMoviesWithFallback(
      nowPlayingVi.results,
      nowPlayingEn?.results ?? [],
    ).slice(0, 14);

    const popularTv = mapTmdbTvWithFallback(
      popularTvVi.results,
      popularTvEn?.results ?? [],
    ).slice(0, 14);

    const topRatedMovies = mapTmdbMoviesWithFallback(
      topRatedVi.results,
      topRatedEn?.results ?? [],
    ).slice(0, 14);

    return {
      hero: selectFeaturedHero(trendingAll),
      trendingAll,
      nowPlayingMovies,
      popularTv,
      topRatedMovies,
      fetchedAtIso: new Date().toISOString(),
    };
  }
}

export const tmdbMetadataProvider = new TmdbMetadataProvider();
