export type MediaKind = "movie" | "tv";

export type StreamFormat = "hls" | "mp4";

export type SubtitleFormat = "vtt" | "srt";

/**
 * Normalized content key separating movies (seasonNumber & episodeNumber null)
 * from TV episodes (seasonNumber >= 0, episodeNumber >= 1).
 */
export interface ContentReference {
  mediaType: MediaKind;
  tmdbId: number;
  seasonNumber: number | null;
  episodeNumber: number | null;
}

export interface CatalogItem {
  id: number;
  mediaType: MediaKind;
  titleVi: string;
  originalTitle: string;
  overview: string;
  overviewLanguage: "vi" | "en" | "none";
  releaseDate: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number | null;
  genreIds: number[];
  /**
   * Playability is strictly decoupled from TMDB metadata.
   * Only true when an authorized MediaProvider confirms an active source.
   */
  isPlayable: boolean;
}

export interface HomeCatalogData {
  hero: CatalogItem | null;
  trendingAll: CatalogItem[];
  nowPlayingMovies: CatalogItem[];
  popularTv: CatalogItem[];
  topRatedMovies: CatalogItem[];
  fetchedAtIso: string;
}

export interface MovieMetadataProvider {
  readonly providerName: string;
  isConfigured(): boolean;
  getHomeCatalog(): Promise<HomeCatalogData>;
}

export interface AuthorizedMediaSource {
  id: string;
  providerName: string;
  providerItemId: string;
  content: ContentReference;
  streamUrl: string;
  format: StreamFormat;
  label: string;
  licenseNote: string;
  isActive: boolean;
  requiresSignedAccess: boolean;
  lastCheckedAtIso: string | null;
}

export interface MediaProvider {
  readonly providerName: string;
  getSourcesForContent(content: ContentReference): Promise<AuthorizedMediaSource[]>;
  hasPlayableSource(content: ContentReference): Promise<boolean>;
}

export interface AuthorizedSubtitleTrack {
  id: string;
  providerName: string;
  providerItemId: string;
  mediaSourceId: string | null;
  content: ContentReference;
  languageCode: string;
  label: string;
  format: SubtitleFormat;
  subtitleUrl: string;
  isDefault: boolean;
  requiresSignedAccess: boolean;
}

export interface SubtitleProvider {
  readonly providerName: string;
  getSubtitlesForContent(
    content: ContentReference,
    mediaSourceId?: string | null,
  ): Promise<AuthorizedSubtitleTrack[]>;
}

/**
 * Future Phase 5+ contract for authorized automatic media/episode/subtitle
 * synchronization. Distinct from TMDB catalog ISR revalidation.
 */
export interface ProviderSyncCursor {
  providerName: string;
  cursor: string | null;
  lastSyncedAtIso: string | null;
}

export interface ProviderSyncResult {
  providerName: string;
  nextCursor: string | null;
  addedCount: number;
  updatedCount: number;
  deactivatedCount: number;
  skippedCount: number;
  retryableErrors: string[];
  completedAtIso: string;
}

export interface AuthorizedProviderSyncAdapter {
  readonly providerName: string;
  syncIncremental(cursor: ProviderSyncCursor): Promise<ProviderSyncResult>;
  verifyAvailability(providerItemIds: string[]): Promise<Record<string, boolean>>;
}
