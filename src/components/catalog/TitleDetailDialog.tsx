"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { formatVietnameseDate, formatVoteAverage } from "@/lib/format/vietnamese";
import type { CatalogItem } from "@/lib/providers/contracts";
import { getTmdbBackdropUrl } from "@/lib/tmdb/images";

interface TitleDetailDialogProps {
  item: CatalogItem | null;
  onClose: () => void;
}

export function TitleDetailDialog({ item, onClose }: TitleDetailDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!item) {
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  const backdropUrl = getTmdbBackdropUrl(item.backdropPath, "w1280");
  const releaseDateVi = formatVietnameseDate(item.releaseDate);
  const rating = formatVoteAverage(item.voteAverage);
  const mediaLabel = item.mediaType === "movie" ? "Phim lẻ" : "Phim bộ";
  const showOriginalTitle =
    item.originalTitle.toLowerCase() !== item.titleVi.toLowerCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="title-detail-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-lg border border-white/15 bg-surface shadow-2xl">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Đóng thông tin phim"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-canvas/85 text-ink transition-colors duration-150 hover:bg-surface-elevated"
        >
          <X className="h-5 w-5" />
        </button>

        {backdropUrl ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-canvas">
            <Image
              src={backdropUrl}
              alt={item.titleVi}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
          </div>
        ) : null}

        <div className="space-y-6 p-6 sm:p-8">
          <div className="space-y-2">
            <h2 id="title-detail-heading" className="cine-heading text-ink">
              {item.titleVi}
            </h2>
            {showOriginalTitle ? (
              <p className="cine-body text-muted">{item.originalTitle}</p>
            ) : null}
            <p className="cine-sm text-muted tabular-nums">
              {[
                mediaLabel,
                releaseDateVi ? `Khởi chiếu ${releaseDateVi}` : null,
                rating ? `Điểm TMDB ${rating}/10` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>

          <div className="space-y-2 max-w-[65ch]">
            <p className="cine-body text-ink/95">
              {item.overview || "Hiện chưa có mô tả nội dung cho tựa phim này trên TMDB."}
            </p>
            {item.overviewLanguage === "en" ? (
              <p className="cine-sm text-muted">
                Đang hiển thị bản tóm tắt tiếng Anh gốc do TMDB chưa có bản dịch tiếng Việt.
              </p>
            ) : null}
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <p className="cine-body font-semibold text-ink">
              Trạng thái nguồn phát và phụ đề
            </p>
            <p className="cine-sm text-muted max-w-[65ch]">
              Nguồn phát: {item.isPlayable ? "Đã kết nối nguồn hợp pháp" : "Chưa gắn nguồn phát hợp pháp"}. TMDB chỉ cung cấp thông tin phim. Trình phát thử nghiệm với nguồn mẫu hợp pháp và phụ đề tiếng Việt sẽ được triển khai ở Phase 2, còn trang chi tiết đầy đủ và chọn mùa/tập sẽ hoàn thiện ở Phase 3.
            </p>
            <div className="pt-1">
              <Link
                href="/diagnostics"
                onClick={onClose}
                className="inline-flex items-center rounded-md bg-accent px-4 py-2.5 cine-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-hover"
              >
                Kiểm tra tương thích phát trên thiết bị này
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
