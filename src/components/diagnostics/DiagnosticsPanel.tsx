"use client";

import { Check, Copy, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DIAGNOSTIC_CODEC_PROBES,
  classifyRemoteKey,
  formatSupportLabel,
  interpretCanPlayType,
  type CapabilitySupportLevel,
  type RemoteKeyEventRecord,
} from "@/lib/diagnostics/capabilities";

interface CodecCheckResult {
  id: string;
  label: string;
  mimeType: string;
  rawResult: string;
  level: CapabilitySupportLevel;
  mseSupported: boolean | null;
}

interface JsApiCheckResult {
  name: string;
  available: boolean;
}

interface DiagnosticsSnapshot {
  userAgent: string;
  platform: string;
  language: string;
  viewportWidth: number;
  viewportHeight: number;
  screenWidth: number;
  screenHeight: number;
  devicePixelRatio: number;
  html5VideoSupported: boolean;
  mseSupported: boolean;
  fullscreenEnabled: boolean;
  webkitFullscreenEnabled: boolean;
  requestFullscreenAvailable: boolean;
  codecs: CodecCheckResult[];
  jsApis: JsApiCheckResult[];
}

function collectDiagnostics(): DiagnosticsSnapshot {
  const videoEl = document.createElement("video");
  const html5VideoSupported = typeof videoEl.canPlayType === "function";

  const mediaSourceCtor =
    typeof window !== "undefined" && "MediaSource" in window
      ? window.MediaSource
      : undefined;
  const mseSupported =
    typeof mediaSourceCtor !== "undefined" &&
    typeof mediaSourceCtor.isTypeSupported === "function";

  const codecs: CodecCheckResult[] = DIAGNOSTIC_CODEC_PROBES.map((probe) => {
    const rawResult = html5VideoSupported ? videoEl.canPlayType(probe.mimeType) : "";
    const mseCheck =
      mseSupported && probe.category !== "hls"
        ? mediaSourceCtor.isTypeSupported(probe.mimeType)
        : null;

    return {
      id: probe.id,
      label: probe.label,
      mimeType: probe.mimeType,
      rawResult: rawResult || "(rỗng)",
      level: interpretCanPlayType(rawResult),
      mseSupported: mseCheck,
    };
  });

  const docWithWebkit = document as Document & {
    webkitFullscreenEnabled?: boolean;
  };
  const elWithWebkit = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };

  let localStorageAvailable = false;
  try {
    const testKey = "__cinehome_diag__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    localStorageAvailable = true;
  } catch {
    localStorageAvailable = false;
  }

  const jsApis: JsApiCheckResult[] = [
    { name: "fetch", available: typeof window.fetch === "function" },
    { name: "Promise", available: typeof Promise === "function" },
    { name: "AbortController", available: typeof AbortController === "function" },
    { name: "Intl.DateTimeFormat", available: typeof Intl !== "undefined" && typeof Intl.DateTimeFormat === "function" },
    { name: "ResizeObserver", available: typeof ResizeObserver === "function" },
    { name: "IntersectionObserver", available: typeof IntersectionObserver === "function" },
    { name: "localStorage", available: localStorageAvailable },
    { name: "URL.createObjectURL", available: typeof URL !== "undefined" && typeof URL.createObjectURL === "function" },
    { name: "TextDecoder (UTF-8)", available: typeof TextDecoder === "function" },
    { name: "HTMLTrackElement (WebVTT)", available: typeof HTMLTrackElement !== "undefined" },
  ];

  return {
    userAgent: navigator.userAgent || "Không xác định",
    platform: navigator.platform || "Không xác định",
    language: navigator.language || "Không xác định",
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    screenWidth: window.screen?.width ?? 0,
    screenHeight: window.screen?.height ?? 0,
    devicePixelRatio: window.devicePixelRatio || 1,
    html5VideoSupported,
    mseSupported,
    fullscreenEnabled: Boolean(document.fullscreenEnabled),
    webkitFullscreenEnabled: Boolean(docWithWebkit.webkitFullscreenEnabled),
    requestFullscreenAvailable:
      typeof elWithWebkit.requestFullscreen === "function" ||
      typeof elWithWebkit.webkitRequestFullscreen === "function",
    codecs,
    jsApis,
  };
}

function getCategoryLabel(category: RemoteKeyEventRecord["category"]): string {
  switch (category) {
    case "dpad":
      return "Điều hướng D-pad";
    case "confirm":
      return "Chọn / OK";
    case "back":
      return "Quay lại / Thoát";
    case "media":
      return "Phím Media";
    default:
      return "Phím khác";
  }
}

export function DiagnosticsPanel() {
  const [snapshot, setSnapshot] = useState<DiagnosticsSnapshot | null>(null);
  const [keyEvents, setKeyEvents] = useState<RemoteKeyEventRecord[]>([]);
  const [copied, setCopied] = useState(false);
  const eventCounterRef = useRef(0);

  const refreshDiagnostics = useCallback(() => {
    setSnapshot(collectDiagnostics());
  }, []);

  useEffect(() => {
    refreshDiagnostics();

    const handleResize = () => {
      setSnapshot(collectDiagnostics());
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [refreshDiagnostics]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      eventCounterRef.current += 1;
      const legacyKeyCode = event.keyCode || event.which || 0;
      const record: RemoteKeyEventRecord = {
        id: eventCounterRef.current,
        timestamp: new Date().toLocaleTimeString("vi-VN"),
        key: event.key || "(trống)",
        code: event.code || "(trống)",
        legacyKeyCode,
        category: classifyRemoteKey(event.key, legacyKeyCode),
      };
      setKeyEvents((prev) => [record, ...prev].slice(0, 12));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCopyReport = async () => {
    if (!snapshot) {
      return;
    }

    const reportText = JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        ...snapshot,
        recentRemoteKeys: keyEvents.slice(0, 8),
      },
      null,
      2,
    );

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(reportText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-10">
      <div
        role="note"
        className="border-l-2 border-accent bg-surface px-5 py-4 max-w-[75ch]"
      >
        <p className="cine-body font-semibold text-ink">
          Lưu ý quan trọng về kết quả kiểm tra
        </p>
        <p className="mt-1 cine-body text-muted">
          Trang này chỉ kiểm tra các API và định dạng mà trình duyệt khai báo hỗ trợ. Phát hiện năng lực trình duyệt không phải là bằng chứng đảm bảo phát video mượt mà trên thiết bị thực tế. Cần kiểm thử phát video HLS và MP4 thật ở Phase 2 trên chính chiếc TCL Smart TV của bạn.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={refreshDiagnostics}
          className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 cine-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-hover"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Quét lại thiết bị</span>
        </button>

        <button
          type="button"
          onClick={handleCopyReport}
          disabled={!snapshot}
          className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-surface px-4 py-2.5 cine-sm font-medium text-ink transition-colors duration-150 hover:bg-surface-elevated disabled:opacity-50"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{copied ? "Đã sao chép báo cáo" : "Sao chép báo cáo JSON"}</span>
        </button>
      </div>

      {!snapshot ? (
        <p className="cine-body text-muted">Đang thu thập thông số trình duyệt…</p>
      ) : (
        <>
          <section aria-labelledby="diag-browser" className="space-y-4">
            <h2 id="diag-browser" className="cine-heading text-ink">
              Trình duyệt và khung hiển thị
            </h2>
            <dl className="divide-y divide-white/10 border-y border-white/10">
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">User Agent</dt>
                <dd className="cine-sm text-ink break-words">{snapshot.userAgent}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">Kích thước Viewport</dt>
                <dd className="cine-sm text-ink tabular-nums">
                  {snapshot.viewportWidth} x {snapshot.viewportHeight} px (tỷ lệ điểm ảnh {snapshot.devicePixelRatio}x)
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">Độ phân giải màn hình</dt>
                <dd className="cine-sm text-ink tabular-nums">
                  {snapshot.screenWidth} x {snapshot.screenHeight} px
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">Nền tảng và ngôn ngữ</dt>
                <dd className="cine-sm text-ink">
                  {snapshot.platform} · {snapshot.language}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="diag-video" className="space-y-4">
            <h2 id="diag-video" className="cine-heading text-ink">
              Khả năng phát Video, HLS, MSE và Fullscreen
            </h2>
            <dl className="divide-y divide-white/10 border-y border-white/10">
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">HTML5 Video</dt>
                <dd
                  className={
                    snapshot.html5VideoSupported
                      ? "cine-sm font-semibold text-[#34D399]"
                      : "cine-sm font-semibold text-[#F87171]"
                  }
                >
                  {snapshot.html5VideoSupported ? "Hỗ trợ phần tử <video>" : "Không hỗ trợ"}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">Media Source Extensions (MSE)</dt>
                <dd
                  className={
                    snapshot.mseSupported
                      ? "cine-sm font-semibold text-[#34D399]"
                      : "cine-sm font-semibold text-[#F87171]"
                  }
                >
                  {snapshot.mseSupported
                    ? "Hỗ trợ (đủ điều kiện thử nghiệm HLS.js)"
                    : "Không hỗ trợ (chỉ phát được Native HLS hoặc MP4)"}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="cine-sm font-medium text-muted">Fullscreen API</dt>
                <dd className="cine-sm text-ink">
                  Chuẩn: {snapshot.fullscreenEnabled ? "Có" : "Không"} · WebKit:{" "}
                  {snapshot.webkitFullscreenEnabled ? "Có" : "Không"} · Hàm requestFullscreen:{" "}
                  {snapshot.requestFullscreenAvailable ? "Có" : "Không"}
                </dd>
              </div>
            </dl>

            <div className="overflow-x-auto border border-white/10 rounded-md">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-surface">
                    <th className="px-4 py-3 cine-sm font-semibold text-ink">Định dạng / Codec</th>
                    <th className="px-4 py-3 cine-sm font-semibold text-ink">canPlayType</th>
                    <th className="px-4 py-3 cine-sm font-semibold text-ink">MSE isTypeSupported</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {snapshot.codecs.map((codec) => (
                    <tr key={codec.id} className="bg-canvas">
                      <td className="px-4 py-3">
                        <p className="cine-sm font-medium text-ink">{codec.label}</p>
                        <p className="cine-sm text-muted">{codec.mimeType}</p>
                      </td>
                      <td className="px-4 py-3 cine-sm">
                        <span
                          className={
                            codec.level === "supported"
                              ? "font-semibold text-[#34D399]"
                              : codec.level === "partial"
                                ? "font-semibold text-[#FBBF24]"
                                : "text-muted"
                          }
                        >
                          {formatSupportLabel(codec.level)}
                        </span>
                        <span className="block text-muted">Giá trị: {codec.rawResult}</span>
                      </td>
                      <td className="px-4 py-3 cine-sm">
                        {codec.mseSupported === null ? (
                          <span className="text-muted">Không áp dụng</span>
                        ) : codec.mseSupported ? (
                          <span className="font-semibold text-[#34D399]">Hỗ trợ</span>
                        ) : (
                          <span className="font-semibold text-[#F87171]">Không hỗ trợ</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="diag-remote" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="diag-remote" className="cine-heading text-ink">
                Sự kiện bàn phím và điều khiển từ xa
              </h2>
              {keyEvents.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setKeyEvents([])}
                  className="cine-sm font-medium text-muted transition-colors duration-150 hover:text-ink"
                >
                  Xóa nhật ký phím
                </button>
              ) : null}
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Vùng thử nghiệm phím điều khiển từ xa"
              className="rounded-md border border-white/15 bg-surface px-5 py-4"
            >
              <p className="cine-body text-ink">
                Nhấn bất kỳ phím nào trên bàn phím hoặc điều khiển từ xa TCL (Lên, Xuống, Trái, Phải, OK, Back, Tua) để ghi nhận mã phím thực tế.
              </p>
              <p className="mt-1 cine-sm text-muted">
                Vùng này có thể nhận focus trực tiếp bằng phím Tab hoặc D-pad.
              </p>
            </div>

            {keyEvents.length === 0 ? (
              <p className="cine-sm text-muted">
                Chưa có sự kiện phím nào được ghi nhận. Hãy nhấn phím mũi tên, Enter hoặc Escape để kiểm tra.
              </p>
            ) : (
              <div className="overflow-x-auto border border-white/10 rounded-md">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-surface">
                      <th className="px-4 py-2.5 cine-sm font-semibold text-ink">Thời gian</th>
                      <th className="px-4 py-2.5 cine-sm font-semibold text-ink">Phân loại</th>
                      <th className="px-4 py-2.5 cine-sm font-semibold text-ink">event.key</th>
                      <th className="px-4 py-2.5 cine-sm font-semibold text-ink">event.code</th>
                      <th className="px-4 py-2.5 cine-sm font-semibold text-ink">keyCode</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 tabular-nums">
                    {keyEvents.map((item) => (
                      <tr key={item.id} className="bg-canvas">
                        <td className="px-4 py-2.5 cine-sm text-muted">{item.timestamp}</td>
                        <td className="px-4 py-2.5 cine-sm font-medium text-accent">
                          {getCategoryLabel(item.category)}
                        </td>
                        <td className="px-4 py-2.5 cine-sm text-ink">{item.key}</td>
                        <td className="px-4 py-2.5 cine-sm text-muted">{item.code}</td>
                        <td className="px-4 py-2.5 cine-sm text-ink">{item.legacyKeyCode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section aria-labelledby="diag-js" className="space-y-4">
            <h2 id="diag-js" className="cine-heading text-ink">
              Tương thích JavaScript cơ bản
            </h2>
            <dl className="grid grid-cols-1 gap-x-8 divide-y divide-white/10 border-y border-white/10 sm:grid-cols-2">
              {snapshot.jsApis.map((api) => (
                <div key={api.name} className="flex items-center justify-between py-3">
                  <dt className="cine-sm text-ink">{api.name}</dt>
                  <dd
                    className={
                      api.available
                        ? "cine-sm font-semibold text-[#34D399]"
                        : "cine-sm font-semibold text-[#F87171]"
                    }
                  >
                    {api.available ? "Hỗ trợ" : "Không hỗ trợ"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
    </div>
  );
}
