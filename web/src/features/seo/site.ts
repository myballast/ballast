// What search engines are told about Ballast's public pages.
//
// The address is written here and not read from the environment: the landing page is a
// static file (public/landing.html) that names the same address in its canonical link,
// and two sources for one address would be two answers to "where does Ballast live".
export const siteURL = "https://myballast.pro";

// The pages anybody can read without a session, and so the only ones worth indexing.
// The proxy lets exactly these through (proxy-rule.ts); a test keeps the two lists in step.
export const publicPages = ["/", "/docs/ci", "/docs/webhook", "/privacy", "/terms"] as const;

// Everything behind a session. Disallowing it saves crawlers a redirect to the sign-in
// page for every link they find; it hides nothing, since none of it is readable anyway.
export const privatePrefixes = ["/projects", "/runs", "/invitations", "/login", "/api/", "/auth/", "/dev/"] as const;

export function absolute(page: string): string {
  return page === "/" ? `${siteURL}/` : `${siteURL}${page}`;
}

export type RobotsRules = {
  rules: { userAgent: string; allow: string[]; disallow: string[] };
  sitemap: string;
};

export function robotsRules(): RobotsRules {
  return {
    rules: { userAgent: "*", allow: ["/"], disallow: [...privatePrefixes] },
    sitemap: `${siteURL}/sitemap.xml`,
  };
}

export type SitemapEntry = { url: string; changeFrequency: "monthly"; priority: number };

export function sitemapEntries(): SitemapEntry[] {
  return publicPages.map((page) => ({
    url: absolute(page),
    changeFrequency: "monthly",
    priority: page === "/" ? 1 : 0.5,
  }));
}

export type PublicPageMetadata = {
  title: string;
  description: string;
  alternates: { canonical: string };
  robots: { index: true; follow: true };
  openGraph: { type: "website"; siteName: "Ballast"; title: string; description: string; url: string };
};

// The metadata of a public page: indexable, with its own address as canonical, so that
// "/docs/ci/" or a link with a query string are read as this page and not as another.
export function publicPageMetadata(page: (typeof publicPages)[number], title: string, description: string): PublicPageMetadata {
  return {
    title,
    description,
    alternates: { canonical: absolute(page) },
    robots: { index: true, follow: true },
    openGraph: { type: "website", siteName: "Ballast", title, description, url: absolute(page) },
  };
}
