import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-canvas">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="space-y-2 max-w-[65ch]">
          <p className="cine-body font-semibold text-ink">
            Cine<span className="text-accent">Home</span>
          </p>
          <p className="cine-sm text-muted">
            Sản phẩm này sử dụng TMDB API cho siêu dữ liệu phim nhưng không được TMDB xác nhận hay chứng nhận. Nguồn phát video và phụ đề được quản lý độc lập theo các nhà cung cấp hợp pháp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 cine-sm text-muted">
          <Link href="/" className="transition-colors duration-150 hover:text-ink">
            Trang chủ
          </Link>
          <Link href="/diagnostics" className="transition-colors duration-150 hover:text-ink">
            Chẩn đoán trình duyệt &amp; Smart TV
          </Link>
        </div>
      </div>
    </footer>
  );
}
