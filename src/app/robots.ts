import type { MetadataRoute } from "next";

/**
 * Disable public search engine indexing by default for household privacy.
 * Note: robots.txt / noindex is NOT authentication or access control.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
