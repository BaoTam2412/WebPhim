import type { Metadata } from "next";
import { DiagnosticsPanel } from "@/components/diagnostics/DiagnosticsPanel";

export const metadata: Metadata = {
  title: "Chẩn đoán trình duyệt & Smart TV",
  description:
    "Kiểm tra năng lực trình duyệt, codec video, HLS, MSE, Fullscreen API và sự kiện điều khiển từ xa trên máy tính, điện thoại và TCL Smart TV.",
};

export default function DiagnosticsPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-24 pb-20 sm:px-6 lg:px-10">
      <header className="mb-8 space-y-3">
        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
          Chẩn đoán trình duyệt và Smart TV
        </h1>
        <p className="cine-body max-w-[65ch] text-muted">
          Công cụ nhẹ giúp ghi nhận thông số trình duyệt, khả năng hỗ trợ HTML5 video, Native HLS, MSE, codec H.264/AAC, Fullscreen API và mã phím điều khiển từ xa.
        </p>
      </header>

      <DiagnosticsPanel />
    </div>
  );
}
