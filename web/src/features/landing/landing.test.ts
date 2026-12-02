// The landing page is a static file (public/landing.html). These tests hold the rules of its copy that
// a later edit could break without anybody noticing: what it may not claim, and what it must link to.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync(new URL("../../../public/landing.html", import.meta.url), "utf8");
const visible = page.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");

test("it names no repository, demo or release tag that does not exist", () => {
  for (const dead of ["ballast-" + "action", "ballast-" + "demo", "v1.2" + ".3", "releases/" + "tag"]) {
    assert.ok(!page.includes(dead), `the landing mentions ${dead}`);
  }
});

test("it never says the project is open source, except in the visitor's own question", () => {
  const hits = visible.match(/open[ -]source/gi) ?? [];
  assert.equal(hits.length, 1, "only the FAQ question may use the words");
  assert.match(visible, /<summary>Is it open source\?<\/summary>/);
});

test("the CLI, the Action and the template are only ever 'coming soon'", () => {
  assert.match(visible, /Coming soon/);
  assert.ok(!/uses:\s*myballast/.test(page), "an Action snippet is shown");
  assert.ok(!/curl[^<]*releases\/download/.test(page), "an install snippet for the CLI is shown");
});

test("it holds no imitation of the app's interface", () => {
  assert.ok(!/class="mock/.test(page), "a hand-built mockup is back");
  assert.ok(!page.includes("staging.example"), "the old mockup's target is back");
});

test("it has one H1, the GitHub link in the places that matter, and the CI and webhook pages", () => {
  assert.equal((page.match(/<h1[\s>]/g) ?? []).length, 1);
  const github = page.match(/href="https:\/\/github\.com\/myballast\/ballast"/g) ?? [];
  assert.ok(github.length >= 5, `GitHub is linked ${github.length} times: nav, hero, self-host, final call, footer`);
  for (const href of ["/docs/ci", "/docs/webhook", "mailto:contact@myballast.pro", "#how", "#features", "#safety", "#ci", "#self-host", "#faq"]) {
    assert.ok(page.includes(`href="${href}"`), `no link to ${href}`);
  }
  assert.ok(!page.includes('href="#compare"'), "the compare link is back");
});

test("it carries no drop effect, no weight beyond 400 and 500, and no glow", () => {
  const dropEffect = new RegExp(["box", "text", "drop"].map((k) => `${k}-sha` + "dow").join("|"));
  assert.ok(!dropEffect.test(page), "a drop effect");
  assert.ok(!/font-weight:\s*(?:(?:[1-3]|[6-9])00|bold)/.test(page), "a weight other than 400 and 500");
  assert.ok(!/glow/.test(page.replace(/texture without glow/, "")), "a glow is used");
});

test("it states the plan of the beta without a price", () => {
  assert.match(visible, /Free during the beta/);
  assert.ok(!/[$€£]\s?\d/.test(visible), "a price is written");
});

test("its head is well formed for a search engine: language, charset first, one canonical address", () => {
  assert.ok(page.startsWith('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">'), "the page does not open with its language and charset");
  assert.equal(page.match(/<link rel="canonical"/g)?.length, 1);
  assert.equal(page.match(/<title>/g)?.length, 1);
  assert.equal(page.match(/<meta name="description"/g)?.length, 1);
  assert.ok(!page.includes("claude:"), "a tool's meta tag is in the page");
  assert.ok(!page.includes("BlinkMacSystemFont,sans-serif;background"), "a foreign base style is back");
  const head = page.slice(0, page.indexOf("</head>"));
  assert.ok(head.includes("<title>") && !head.includes("<header"), "the title is not in the head, or content is");
});

test("its share image is a real file of the size it declares", () => {
  const image = page.match(/<meta property="og:image" content="https:\/\/myballast\.pro\/([^"]+)">/)?.[1];
  assert.equal(image, "media/og.png");
  const png = readFileSync(new URL(`../../../public/${image}`, import.meta.url));
  assert.equal(png.readUInt32BE(16), 1200, "width");
  assert.equal(png.readUInt32BE(20), 630, "height");
  assert.match(page, /<meta name="twitter:card" content="summary_large_image">/);
});

function structuredData(): Array<Record<string, unknown>> {
  return [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
}

function plain(fragment: string): string {
  return fragment
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

test("its structured data states no rating, review or count", () => {
  const blocks = structuredData();
  assert.deepEqual(blocks.map((block) => block["@type"]), ["SoftwareApplication", "FAQPage"]);
  // The visitor's own question is the one place the words may appear, as on the page.
  const text = JSON.stringify(blocks).replace('"name":"Is it open source?"', "");
  for (const invented of ["aggregateRating", "review", "ratingValue", "userInteractionCount", "open source", "Open Source"]) {
    assert.ok(!text.includes(invented), invented);
  }
});

test("the FAQ of the structured data is the page's own FAQ, word for word", () => {
  const shown = [...visible.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((match) => [plain(match[1]), plain(match[2])]);
  const faq = structuredData()[1] as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
  assert.ok(shown.length > 0);
  assert.deepEqual(faq.mainEntity.map((entry) => [entry.name, entry.acceptedAnswer.text]), shown);
});
