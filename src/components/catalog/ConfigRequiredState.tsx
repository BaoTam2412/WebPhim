import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ConfigRequiredStateProps {
  mode: "missing-token" | "fetch-error";
  errorMessage?: string;
}

export function ConfigRequiredState({
  mode,
  errorMessage,
}: ConfigRequiredStateProps) {
  const isMissingToken = mode === "missing-token";

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-28 pb-20 sm:px-6 lg:px-10">
      <section className="max-w-3xl space-y-6">
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-ink">
          {isMissingToken
            ? "Kết nối TMDB để mở kho phim gia đình"
            : "Tạm thời chưa thể tải danh mục từ TMDB"}
        </h1>

        <p className="cine-body max-w-[60ch] text-muted">
          {isMissingToken
            ? "CineHome chưa tìm thấy khóa TMDB_API_READ_ACCESS_TOKEN trong tệp cấu hình cục bộ. Hãy thiết lập khóa đọc TMDB trên máy của bạn để trang chủ hiển thị dữ liệu phim thật bằng tiếng Việt."
            : errorMessage ||
              "Máy chủ không thể nhận dữ liệu hợp lệ từ TMDB lúc này. Hãy kiểm tra lại kết nối mạng hoặc tính hợp lệ của khóa TMDB_API_READ_ACCESS_TOKEN."}
        </p>

        <div className="pt-1">
          <Link
            href="/diagnostics"
            className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 cine-body font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-hover"
          >
            <span>Kiểm tra tương thích thiết bị và Smart TV</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="setup-guide-heading"
        className="mt-14 max-w-3xl border-t border-white/10 pt-10 space-y-6"
      >
        <h2 id="setup-guide-heading" className="cine-heading text-ink">
          Hướng dẫn cấu hình .env.local trên máy tính
        </h2>

        <ol className="list-decimal space-y-3 pl-5 cine-body text-ink/90 max-w-[65ch]">
          <li>
            Đăng nhập tài khoản TMDB tại trang cài đặt API để lấy chuỗi{" "}
            <span className="font-semibold text-ink">API Read Access Token</span>{" "}
            (khóa chỉ dùng ở phía máy chủ, không gửi về trình duyệt).
          </li>
          <li>
            Tạo tệp <code className="text-accent">.env.local</code> ở thư mục gốc dự án dựa theo mẫu trong{" "}
            <code className="text-accent">.env.example</code>.
          </li>
          <li>
            Điền dòng{" "}
            <code className="text-accent">TMDB_API_READ_ACCESS_TOKEN=chuỗi_token_của_bạn</code>{" "}
            vào <code className="text-accent">.env.local</code> rồi khởi động lại máy chủ phát triển.
          </li>
        </ol>

        <p className="cine-sm text-muted max-w-[65ch]">
          Lưu ý bảo mật: Tệp .env.local đã được chặn sẵn trong .gitignore để tránh đẩy khóa bí mật lên GitHub. Không chia sẻ token thật trong khung trò chuyện hay trong mã nguồn công khai.
        </p>
      </section>
    </div>
  );
}
