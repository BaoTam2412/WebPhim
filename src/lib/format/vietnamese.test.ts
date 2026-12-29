import { describe, expect, it } from "vitest";
import {
  extractReleaseYear,
  formatVietnameseDate,
  formatVoteAverage,
  truncateWords,
} from "./vietnamese";

describe("vietnamese formatting helpers", () => {
  it("formats ISO dates to Vietnamese DD/MM/YYYY", () => {
    expect(formatVietnameseDate("2025-12-09")).toBe("09/12/2025");
    expect(formatVietnameseDate("1999-03-31")).toBe("31/03/1999");
  });

  it("returns null for invalid or missing dates", () => {
    expect(formatVietnameseDate(null)).toBeNull();
    expect(formatVietnameseDate("")).toBeNull();
    expect(formatVietnameseDate("2025-13-40")).toBeNull();
  });

  it("extracts release year cleanly", () => {
    expect(extractReleaseYear("2024-05-11")).toBe("2024");
    expect(extractReleaseYear(null)).toBeNull();
  });

  it("formats TMDB vote averages safely", () => {
    expect(formatVoteAverage(8.26)).toBe("8.3");
    expect(formatVoteAverage(0)).toBeNull();
    expect(formatVoteAverage(null)).toBeNull();
  });

  it("truncates long copy cleanly by word count", () => {
    expect(truncateWords("Một hai ba bốn năm", 3)).toBe("Một hai ba…");
    expect(truncateWords("Một hai", 5)).toBe("Một hai");
  });
});
