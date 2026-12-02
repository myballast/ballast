import type { MetadataRoute } from "next";

import { sitemapEntries } from "@/features/seo/site";

// Served at /sitemap.xml, which the proxy lets through without a session (proxy-rule.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries();
}
