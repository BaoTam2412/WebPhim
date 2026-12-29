export type CapabilitySupportLevel = "supported" | "partial" | "unsupported";

export interface CodecProbeDefinition {
  id: string;
  label: string;
  mimeType: string;
  category: "hls" | "video" | "audio";
}

export interface RemoteKeyEventRecord {
  id: number;
  timestamp: string;
  key: string;
  code: string;
  legacyKeyCode: number;
  category: "dpad" | "confirm" | "back" | "media" | "other";
}

export const DIAGNOSTIC_CODEC_PROBES: readonly CodecProbeDefinition[] = [
  {
    id: "native-hls-apple",
    label: "Native HLS (application/vnd.apple.mpegurl)",
    mimeType: "application/vnd.apple.mpegurl",
    category: "hls",
  },
  {
    id: "native-hls-x",
    label: "Native HLS (application/x-mpegURL)",
    mimeType: "application/x-mpegURL",
    category: "hls",
  },
  {
    id: "h264-baseline-aac",
    label: "MP4 H.264 Baseline + AAC-LC",
    mimeType: 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"',
    category: "video",
  },
  {
    id: "h264-main-aac",
    label: "MP4 H.264 Main + AAC-LC",
    mimeType: 'video/mp4; codecs="avc1.4D401E, mp4a.40.2"',
    category: "video",
  },
  {
    id: "h264-high-aac",
    label: "MP4 H.264 High + AAC-LC",
    mimeType: 'video/mp4; codecs="avc1.64001F, mp4a.40.2"',
    category: "video",
  },
  {
    id: "aac-only",
    label: "Âm thanh AAC-LC (mp4a.40.2)",
    mimeType: 'audio/mp4; codecs="mp4a.40.2"',
    category: "audio",
  },
] as const;

export function interpretCanPlayType(result: string): CapabilitySupportLevel {
  if (result === "probably") {
    return "supported";
  }
  if (result === "maybe") {
    return "partial";
  }
  return "unsupported";
}

export function classifyRemoteKey(
  key: string,
  legacyKeyCode: number,
): RemoteKeyEventRecord["category"] {
  if (
    key === "ArrowUp" ||
    key === "ArrowDown" ||
    key === "ArrowLeft" ||
    key === "ArrowRight" ||
    (legacyKeyCode >= 37 && legacyKeyCode <= 40)
  ) {
    return "dpad";
  }

  if (key === "Enter" || key === "Select" || legacyKeyCode === 13 || legacyKeyCode === 23) {
    return "confirm";
  }

  if (
    key === "Escape" ||
    key === "Backspace" ||
    key === "GoBack" ||
    key === "BrowserBack" ||
    legacyKeyCode === 27 ||
    legacyKeyCode === 8 ||
    legacyKeyCode === 4 ||
    legacyKeyCode === 461 ||
    legacyKeyCode === 10009
  ) {
    return "back";
  }

  if (
    key.startsWith("Media") ||
    key === "AudioVolumeUp" ||
    key === "AudioVolumeDown" ||
    key === "AudioVolumeMute"
  ) {
    return "media";
  }

  return "other";
}

export function formatSupportLabel(level: CapabilitySupportLevel): string {
  switch (level) {
    case "supported":
      return "Hỗ trợ (probably / có)";
    case "partial":
      return "Có thể hỗ trợ (maybe)";
    case "unsupported":
      return "Không hỗ trợ";
  }
}
