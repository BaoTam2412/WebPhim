export function formatVietnameseDate(isoDate: string | null | undefined): string | null {
  if (!isoDate) {
    return null;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  return `${dd}/${mm}/${year}`;
}

export function extractReleaseYear(isoDate: string | null | undefined): string | null {
  if (!isoDate) {
    return null;
  }
  const match = /^(\d{4})/.exec(isoDate.trim());
  return match?.[1] ?? null;
}

export function formatVoteAverage(voteAverage: number | null | undefined): string | null {
  if (typeof voteAverage !== "number" || !Number.isFinite(voteAverage) || voteAverage <= 0) {
    return null;
  }
  return voteAverage.toFixed(1);
}

export function truncateWords(text: string, maxWords: number): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return "";
  }
  const words = normalized.split(" ");
  if (words.length <= maxWords) {
    return normalized;
  }
  return `${words.slice(0, maxWords).join(" ")}…`;
}
