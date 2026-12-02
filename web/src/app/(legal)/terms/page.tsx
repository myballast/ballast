import type { Metadata } from "next";

import { publicPageMetadata } from "@/features/seo/site";
import { Terms } from "@/features/legal/components/terms";

export const metadata: Metadata = publicPageMetadata(
  "/terms",
  "Terms of use · Ballast",
  "The terms of the hosted Ballast service, including the rule that you load only servers you own or may test.",
);

// Public: the proxy lets it through without a session (proxy-rule.ts).
export default function TermsPage() {
  return <Terms />;
}
