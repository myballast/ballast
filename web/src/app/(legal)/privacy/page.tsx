import type { Metadata } from "next";

import { publicPageMetadata } from "@/features/seo/site";
import { PrivacyPolicy } from "@/features/legal/components/privacy-policy";

export const metadata: Metadata = publicPageMetadata(
  "/privacy",
  "Privacy policy · Ballast",
  "What Ballast keeps about you, why, who else sees it, and how to have it deleted.",
);

// Public: the proxy lets it through without a session (proxy-rule.ts).
export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
