import { z } from "zod";

export const tmdbBaseItemSchema = z.object({
  id: z.number().int().positive(),
  overview: z.string().optional().default(""),
  poster_path: z.string().nullable().optional().default(null),
  backdrop_path: z.string().nullable().optional().default(null),
  vote_average: z.number().nullable().optional().default(null),
  genre_ids: z.array(z.number().int()).optional().default([]),
});

export const tmdbMovieItemSchema = tmdbBaseItemSchema.extend({
  media_type: z.literal("movie").optional(),
  title: z.string().optional().default(""),
  original_title: z.string().optional().default(""),
  release_date: z.string().nullable().optional().default(null),
});

export const tmdbTvItemSchema = tmdbBaseItemSchema.extend({
  media_type: z.literal("tv").optional(),
  name: z.string().optional().default(""),
  original_name: z.string().optional().default(""),
  first_air_date: z.string().nullable().optional().default(null),
});

export const tmdbTrendingItemSchema = z.object({
  id: z.number().int().positive(),
  media_type: z.enum(["movie", "tv", "person"]),
  title: z.string().optional(),
  original_title: z.string().optional(),
  release_date: z.string().nullable().optional(),
  name: z.string().optional(),
  original_name: z.string().optional(),
  first_air_date: z.string().nullable().optional(),
  overview: z.string().optional().default(""),
  poster_path: z.string().nullable().optional().default(null),
  backdrop_path: z.string().nullable().optional().default(null),
  vote_average: z.number().nullable().optional().default(null),
  genre_ids: z.array(z.number().int()).optional().default([]),
});

export const tmdbMovieListResponseSchema = z.object({
  page: z.number().int().positive(),
  results: z.array(tmdbMovieItemSchema),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
});

export const tmdbTvListResponseSchema = z.object({
  page: z.number().int().positive(),
  results: z.array(tmdbTvItemSchema),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
});

export const tmdbTrendingListResponseSchema = z.object({
  page: z.number().int().positive(),
  results: z.array(tmdbTrendingItemSchema),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
});

export type TmdbMovieItem = z.infer<typeof tmdbMovieItemSchema>;
export type TmdbTvItem = z.infer<typeof tmdbTvItemSchema>;
export type TmdbTrendingItem = z.infer<typeof tmdbTrendingItemSchema>;
