"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import { useRef, useState } from "react";
import {
  extractReleaseYear,
  formatVoteAverage,
  truncateWords,
} from "@/lib/format/vietnamese";
import type { CatalogItem, HomeCatalogData } from "@/lib/providers/contracts";
import { getTmdbBackdropUrl, getTmdbPosterUrl } from "@/lib/tmdb/images";
import { TitleDetailDialog } from "./TitleDetailDialog";

interface MediaRowProps {
  id: string;
  title: string;
  items: CatalogItem[];
  onSelect: (item: CatalogItem) => void;
}

function MediaRow({ id, title, items, onSelect }: MediaRowProps) {
  const railRef = useRef<HTMLDivElement | null>(null);

  if (items.length === 0) {
    return null;
  }

  const scrollRail = (direction: "left" | "right") => {
    const container = railRef.current;
    if (!container) {
      return;
    }
    const distance = Math.max(container.clientWidth * 0.75, 280);
    container.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 space-y-5"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <h2 id={`${id}-heading`} className="cine-heading text-ink">
          {title}
        </h2>

        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollRail("left")}
            aria-label={`Cuộn trái danh sách ${title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-surface text-ink transition-colors duration-150 hover:bg-surface-elevated"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail("right")}
            aria-label={`Cuộn phải danh sách ${title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-surface text-ink transition-colors duration-150 hover:bg-surface-elevated"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="no-scrollbar mx-auto flex max-w-[1440px] gap-4 overflow-x-auto px-4 pb-2 sm:gap-5 sm:px-6 lg:px-10"
      >
        {items.map((item) => {
          const posterUrl = getTmdbPosterUrl(item.posterPath, "w342");
          const year = extractReleaseYear(item.releaseDate);
          const rating = formatVoteAverage(item.voteAverage);
          const typeLabel = item.mediaType === "movie" ? "Phim lẻ" : "Phim bộ";

          return (
            <button
              key={`${item.mediaType}-${item.id}`}
              type="button"
              onClick={() => onSelect(item)}
              className="group w-[152px] shrink-0 text-left sm:w-[184px] lg:w-[206px]"
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-surface ring-1 ring-white/10 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03]">
                {posterUrl ? (
                  <Image
                    src={posterUrl}
                    alt={item.titleVi}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 152px, (max-width: 1024px) 184px, 206px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-end bg-surface-elevated p-4">
                    <span className="cine-sm font-medium text-muted line-clamp-3">
                      {item.titleVi}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 space-y-1">
                <p className="cine-body font-semibold text-ink line-clamp-1 transition-colors duration-150 group-hover:text-accent">
                  {item.titleVi}
                </p>
                <p className="cine-sm text-muted tabular-nums line-clamp-1">
                  {[year, typeLabel, rating ? `${rating}` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface HomeCatalogViewProps {
  catalog: HomeCatalogData;
}

export function HomeCatalogView({ catalog }: HomeCatalogViewProps) {
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  const hero = catalog.hero;
  const heroBackdrop = hero ? getTmdbBackdropUrl(hero.backdropPath, "w1280") : null;
  const heroYear = hero ? extractReleaseYear(hero.releaseDate) : null;
  const heroRating = hero ? formatVoteAverage(hero.voteAverage) : null;
  const heroSummary = hero ? truncateWords(hero.overview, 24) : "";

  const spotlight =
    catalog.topRatedMovies.find(
      (item) => item.backdropPath !== null && item.id !== hero?.id,
    ) ?? null;
  const spotlightBackdrop = spotlight
    ? getTmdbBackdropUrl(spotlight.backdropPath, "w1280")
    : null;

  return (
    <div className="pb-20">
      {hero ? (
        <section
          aria-labelledby="hero-movie-title"
          className="relative flex min-h-[78dvh] max-h-[860px] w-full items-end overflow-hidden bg-canvas pt-24 pb-14 sm:min-h-[84dvh] sm:pb-20"
        >
          {heroBackdrop ? (
            <Image
              src={heroBackdrop}
              alt={hero.titleVi}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          ) : null}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/60 to-canvas/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-canvas/90 via-canvas/45 to-transparent"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="max-w-3xl space-y-4">
              <h1
                id="hero-movie-title"
                className="text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink"
              >
                {hero.titleVi}
              </h1>

              {hero.originalTitle.toLowerCase() !== hero.titleVi.toLowerCase() ? (
                <p className="cine-body font-medium text-muted">{hero.originalTitle}</p>
              ) : null}

              <p className="cine-sm text-muted tabular-nums">
                {[
                  hero.mediaType === "movie" ? "Phim lẻ" : "Phim bộ",
                  heroYear,
                  heroRating ? `Điểm TMDB ${heroRating}` : null,
                  hero.isPlayable ? "Sẵn sàng phát" : "Chưa gắn nguồn phát",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              {heroSummary ? (
                <p className="cine-body max-w-[54ch] text-ink/90">{heroSummary}</p>
              ) : null}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(hero)}
                  className="inline-flex items-center gap-2.5 rounded-md bg-accent px-6 py-3 cine-body font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-hover"
                >
                  <Info className="h-5 w-5" aria-hidden="true" />
                  <span>Xem thông tin phim</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <div className="space-y-14 pt-8 sm:space-y-16 sm:pt-12">
        <MediaRow
          id="thinh-hanh"
          title="Thịnh hành tuần này"
          items={catalog.trendingAll}
          onSelect={setSelectedItem}
        />

        {spotlight && spotlightBackdrop ? (
          <section
            aria-labelledby="spotlight-heading"
            className="border-y border-white/10 bg-surface/60 py-12 sm:py-16"
          >
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:px-10">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md bg-canvas ring-1 ring-white/10">
                <Image
                  src={spotlightBackdrop}
                  alt={spotlight.titleVi}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>

              <div className="space-y-4">
                <h2 id="spotlight-heading" className="cine-heading text-ink">
                  {spotlight.titleVi}
                </h2>
                {spotlight.originalTitle.toLowerCase() !==
                spotlight.titleVi.toLowerCase() ? (
                  <p className="cine-sm text-muted">{spotlight.originalTitle}</p>
                ) : null}
                <p className="cine-sm text-muted tabular-nums">
                  {[
                    "Tuyển chọn đánh giá cao",
                    extractReleaseYear(spotlight.releaseDate),
                    formatVoteAverage(spotlight.voteAverage)
                      ? `Điểm TMDB ${formatVoteAverage(spotlight.voteAverage)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="cine-body max-w-[52ch] text-ink/90">
                  {truncateWords(spotlight.overview, 34) ||
                    "Một tác phẩm điện ảnh nhận điểm đánh giá cao từ cộng đồng TMDB."}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(spotlight)}
                    className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 cine-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-hover"
                  >
                    <Info className="h-4 w-4" aria-hidden="true" />
                    <span>Xem thông tin phim</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <MediaRow
          id="phim-le"
          title="Phim lẻ mới phát hành"
          items={catalog.nowPlayingMovies}
          onSelect={setSelectedItem}
        />

        <MediaRow
          id="phim-bo"
          title="Phim bộ nổi bật"
          items={catalog.popularTv}
          onSelect={setSelectedItem}
        />

        <MediaRow
          id="danh-gia-cao"
          title="Đánh giá cao nhất"
          items={catalog.topRatedMovies}
          onSelect={setSelectedItem}
        />
      </div>

      <TitleDetailDialog
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
