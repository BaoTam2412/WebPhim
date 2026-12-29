import { describe, expect, it } from "vitest";
import {
  classifyRemoteKey,
  formatSupportLabel,
  interpretCanPlayType,
} from "./capabilities";

describe("diagnostics capability helpers", () => {
  it("interprets HTML5 canPlayType values accurately", () => {
    expect(interpretCanPlayType("probably")).toBe("supported");
    expect(interpretCanPlayType("maybe")).toBe("partial");
    expect(interpretCanPlayType("")).toBe("unsupported");
  });

  it("classifies D-pad, confirm, back, and media keys for Smart TV remotes", () => {
    expect(classifyRemoteKey("ArrowRight", 39)).toBe("dpad");
    expect(classifyRemoteKey("Enter", 13)).toBe("confirm");
    expect(classifyRemoteKey("Select", 23)).toBe("confirm");
    expect(classifyRemoteKey("Escape", 27)).toBe("back");
    expect(classifyRemoteKey("GoBack", 461)).toBe("back");
    expect(classifyRemoteKey("MediaPlayPause", 179)).toBe("media");
    expect(classifyRemoteKey("a", 65)).toBe("other");
  });

  it("formats Vietnamese support labels", () => {
    expect(formatSupportLabel("supported")).toContain("Hỗ trợ");
    expect(formatSupportLabel("unsupported")).toContain("Không hỗ trợ");
  });
});
