import { describe, expect, it } from "vitest";
import {
  mapTmdbMoviesWithFallback,
  mapTmdbTrendingWithFallback,
  mapTmdbTvWithFallback,
  selectFeaturedHero,
} from "./mapper";

describe("TMDB mappers with Vietnamese primary and English fallback", () => {
  it("keeps Vietnamese title and overview while preserving original title", () => {
    const result = mapTmdbMoviesWithFallback(
      [
        {
          id: 101,
          title: "Ký Sinh Trùng",
          original_title: "기생충",
          overview: "Câu chuyện về hai gia đình đối lập tại Seoul.",
          release_date: "2019-05-30",
          poster_path: "/poster.jpg",
          backdrop_path: "/backdrop.jpg",
          vote_average: 8.5,
          genre_ids: [35, 53],
        },
      ],
      [],
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.titleVi).toBe("Ký Sinh Trùng");
    expect(result[0]?.originalTitle).toBe("기생충");
    expect(result[0]?.overviewLanguage).toBe("vi");
    expect(result[0]?.isPlayable).toBe(false);
  });

  it("falls back to English overview when Vietnamese overview is empty", () => {
    const result = mapTmdbMoviesWithFallback(
      [
        {
          id: 202,
          title: "Hành Tinh Cát",
          original_title: "Dune",
          overview: "",
          release_date: "2021-09-15",
          poster_path: "/dune.jpg",
          backdrop_path: "/dune-bg.jpg",
          vote_average: 7.9,
          genre_ids: [878],
        },
      ],
      [
        {
          id: 202,
          title: "Dune",
          original_title: "Dune",
          overview: "Paul Atreides journeys to the most dangerous planet.",
          release_date: "2021-09-15",
          poster_path: "/dune.jpg",
          backdrop_path: "/dune-bg.jpg",
          vote_average: 7.9,
          genre_ids: [878],
        },
      ],
    );

    expect(result[0]?.titleVi).toBe("Hành Tinh Cát");
    expect(result[0]?.overview).toContain("Paul Atreides");
    expect(result[0]?.overviewLanguage).toBe("en");
    expect(result[0]?.isPlayable).toBe(false);
  });

  it("filters out person items from trending all results", () => {
    const result = mapTmdbTrendingWithFallback(
      [
        {
          id: 1,
          media_type: "person",
          name: "Actor Name",
          overview: "",
          poster_path: null,
          backdrop_path: null,
          vote_average: null,
          genre_ids: [],
        },
        {
          id: 2,
          media_type: "tv",
          name: "Phim Bộ Hay",
          original_name: "Great Series",
          first_air_date: "2025-01-10",
          overview: "Mô tả phim bộ.",
          poster_path: "/tv.jpg",
          backdrop_path: "/tv-bg.jpg",
          vote_average: 8.1,
          genre_ids: [18],
        },
      ],
      [],
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.mediaType).toBe("tv");
    expect(result[0]?.titleVi).toBe("Phim Bộ Hay");
  });

  it("maps TV items and selects featured hero with backdrop and overview", () => {
    const items = mapTmdbTvWithFallback(
      [
        {
          id: 10,
          name: "No Backdrop",
          original_name: "No Backdrop",
          overview: "Has overview",
          first_air_date: "2025-01-01",
          poster_path: "/a.jpg",
          backdrop_path: null,
          vote_average: 7.0,
          genre_ids: [],
        },
        {
          id: 20,
          name: "Featured Show",
          original_name: "Featured Show",
          overview: "Has both backdrop and overview",
          first_air_date: "2025-02-01",
          poster_path: "/b.jpg",
          backdrop_path: "/b-bg.jpg",
          vote_average: 8.4,
          genre_ids: [],
        },
      ],
      [],
    );

    const hero = selectFeaturedHero(items);
    expect(hero?.id).toBe(20);
  });
});
