import type { MetadataRoute } from "next";

import { robotsRules } from "@/features/seo/site";

// Served at /robots.txt, which the proxy lets through without a session (proxy-rule.ts).
export default function robots(): MetadataRoute.Robots {
  return robotsRules();
}
