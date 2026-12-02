import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Metadata } from "next";

import { publicPageMetadata } from "@/features/seo/site";
import { DocPage } from "@/features/docs/components/doc-page";

export const metadata: Metadata = publicPageMetadata(
  "/docs/ci",
  "Run Ballast from CI · Ballast",
  "Start a load test from a pipeline with a project token, then read whether its thresholds were met or breached.",
);

// Public: the proxy lets it through without a session (proxy-rule.ts). The text is the
// file docs/ci.md of the repository, copied here because the image is built from web/ alone;
// a test of the repository keeps the two identical.
export default async function CIDocPage() {
  const source = await readFile(path.join(process.cwd(), "src/features/docs/content/ci.md"), "utf8");
  return <DocPage title="Run Ballast from CI" source={source} />;
}
