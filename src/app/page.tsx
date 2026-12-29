import { ConfigRequiredState } from "@/components/catalog/ConfigRequiredState";
import { HomeCatalogView } from "@/components/catalog/HomeCatalogView";
import { TmdbProviderError, tmdbMetadataProvider } from "@/lib/tmdb/provider";

export const revalidate = 3600;

export default async function HomePage() {
  if (!tmdbMetadataProvider.isConfigured()) {
    return <ConfigRequiredState mode="missing-token" />;
  }

  try {
    const catalog = await tmdbMetadataProvider.getHomeCatalog();
    return <HomeCatalogView catalog={catalog} />;
  } catch (error) {
    if (error instanceof TmdbProviderError && error.code === "MISSING_TOKEN") {
      return <ConfigRequiredState mode="missing-token" />;
    }

    const message =
      error instanceof TmdbProviderError
        ? error.message
        : "Đã xảy ra lỗi không xác định khi tải dữ liệu từ TMDB.";

    return <ConfigRequiredState mode="fetch-error" errorMessage={message} />;
  }
}
