import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { decide } from "../../proxy-rule.ts";
import { absolute, privatePrefixes, publicPages, publicPageMetadata, robotsRules, siteURL, sitemapEntries } from "./site.ts";

test("the sitemap lists exactly the public pages, at absolute addresses", () => {
  assert.deepEqual(
    sitemapEntries().map((entry) => entry.url),
    ["https://myballast.pro/", "https://myballast.pro/docs/ci", "https://myballast.pro/docs/webhook", "https://myballast.pro/privacy", "https://myballast.pro/terms"],
  );
});

test("every page of the sitemap is one the proxy lets a visitor read", () => {
  for (const page of publicPages) {
    assert.notEqual(decide(page, false), "login", page);
  }
});

test("robots.txt and sitemap.xml are read without a session", () => {
  for (const page of ["/robots.txt", "/sitemap.xml"]) {
    assert.equal(decide(page, false), "continue", page);
  }
});

test("robots.txt points at the sitemap and keeps crawlers out of what needs a session", () => {
  const robots = robotsRules();
  assert.equal(robots.sitemap, `${siteURL}/sitemap.xml`);
  assert.deepEqual(robots.rules.allow, ["/"]);
  for (const prefix of ["/projects", "/runs", "/api/", "/auth/", "/dev/", "/invitations", "/login"]) {
    assert.ok(robots.rules.disallow.includes(prefix), prefix);
  }
  for (const page of publicPages) {
    assert.ok(!privatePrefixes.some((prefix) => page.startsWith(prefix)), `${page} would be disallowed`);
  }
});

test("a disallowed prefix is a page that asks for a session", () => {
  for (const prefix of ["/projects", "/runs", "/invitations"]) {
    assert.equal(decide(prefix, false), "login", prefix);
  }
});

test("a public page is indexable and names itself as canonical", () => {
  const metadata = publicPageMetadata("/docs/ci", "Title", "Description");
  assert.deepEqual(metadata.robots, { index: true, follow: true });
  assert.equal(metadata.alternates.canonical, "https://myballast.pro/docs/ci");
  assert.equal(metadata.openGraph.url, "https://myballast.pro/docs/ci");
  assert.equal(absolute("/"), "https://myballast.pro/");
});

test("the landing page names the same canonical address as the sitemap", () => {
  const landing = readFileSync(new URL("../../../public/landing.html", import.meta.url), "utf8");
  assert.match(landing, /<link rel="canonical" href="https:\/\/myballast\.pro\/">/);
});

test("each public Next page declares its metadata through publicPageMetadata", () => {
  const pages = {
    "/docs/ci": "../../app/(docs)/docs/ci/page.tsx",
    "/docs/webhook": "../../app/(docs)/docs/webhook/page.tsx",
    "/privacy": "../../app/(legal)/privacy/page.tsx",
    "/terms": "../../app/(legal)/terms/page.tsx",
  };
  for (const [page, file] of Object.entries(pages)) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.ok(source.includes(`publicPageMetadata(\n  "${page}"`), page);
  }
});

test("the root layout refuses indexing by default", () => {
  const layout = readFileSync(new URL("../../app/layout.tsx", import.meta.url), "utf8");
  assert.ok(layout.includes("robots: { index: false, follow: false }"));
  assert.ok(existsSync(new URL("../../app/robots.ts", import.meta.url)));
  assert.ok(existsSync(new URL("../../app/sitemap.ts", import.meta.url)));
});
