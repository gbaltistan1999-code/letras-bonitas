import type { Metadata } from "next";
import { locales, siteConfig, type Locale } from "./site-config";
import { absoluteUrl, pathFor, type PageKey } from "./routes";

/**
 * hreflang map for a page: every language version + x-default (Spanish).
 * Used both in <head> (via Metadata alternates) and in sitemap.xml, so the
 * two are always reciprocal and consistent.
 */
export function languageAlternates(key: PageKey): Record<string, string> {
  return alternatesFor((l) => pathFor(l, key));
}

/**
 * Same as languageAlternates, for pages outside the PageKey registry (blog posts).
 * Languages where pathOf returns null are left out; x-default is Spanish when it
 * exists, otherwise the first available language.
 */
export function alternatesFor(pathOf: (locale: Locale) => string | null): Record<string, string> {
  const map: Record<string, string> = {};
  let fallback: string | null = null;
  for (const l of locales) {
    const p = pathOf(l);
    if (p === null) continue;
    map[siteConfig.localeMeta[l].hreflang] = absoluteUrl(p);
    fallback ??= absoluteUrl(p);
  }
  const es = pathOf("es");
  if (fallback) map["x-default"] = es ? absoluteUrl(es) : fallback;
  return map;
}

/**
 * Default share image per language (public/og/), used on every page that has no
 * image of its own (blog posts set theirs). 1200x630, the size WhatsApp,
 * Facebook, X and Discord expect for large previews.
 */
const defaultShareImage: Record<Locale, { src: string; width: number; height: number; alt: string }> = {
  es: { src: "/og/letrashub-es.png", width: 1200, height: 630, alt: "LetrasHub: letras bonitas para copiar y pegar" },
  pt: { src: "/og/letrashub-pt.png", width: 1200, height: 630, alt: "LetrasHub: letras bonitas e diferentes para copiar e colar" },
  en: { src: "/og/letrashub-en.png", width: 1200, height: 630, alt: "LetrasHub: fancy text generator with cool fonts to copy and paste" },
};

const BRAND_SUFFIX = ` | ${siteConfig.name}`;
/** Google cuts titles off at about 60 characters (600px). */
const TITLE_MAX = 60;

/**
 * Drops the " | LetrasHub" suffix when the full title would be cut off in
 * search results, so the keyword part stays visible. Google shows the site
 * name separately anyway. Counts code points, like the SEO check.
 */
export function fitTitle(title: string): string {
  if ([...title].length <= TITLE_MAX || !title.endsWith(BRAND_SUFFIX)) return title;
  return title.slice(0, -BRAND_SUFFIX.length);
}

export function buildMetadata(opts: {
  locale: Locale;
  title: string;
  description: string;
  noindex?: boolean;
  /** Blog posts: published date for og:type=article. */
  publishedTime?: string;
  /** Share image (path under public/). Defaults to the language's site-wide image. */
  image?: { src: string; width: number; height: number; alt: string };
} & ({ key: PageKey } | { pathOf: (locale: Locale) => string | null })): Metadata {
  const { locale, description, noindex, publishedTime, image } = opts;
  const title = fitTitle(opts.title);
  const img = image ?? defaultShareImage[locale];
  const ogImage = { url: absoluteUrl(img.src), width: img.width, height: img.height, alt: img.alt };
  const pathOf = "key" in opts ? (l: Locale) => pathFor(l, opts.key) : opts.pathOf;
  const own = pathOf(locale);
  if (own === null) throw new Error(`buildMetadata: no "${locale}" path`);
  const url = absoluteUrl(own);
  const available = locales.filter((l) => l !== locale && pathOf(l) !== null);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: alternatesFor(pathOf) },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      ...(publishedTime ? { type: "article" as const, publishedTime } : { type: "website" as const }),
      url,
      siteName: siteConfig.name,
      title,
      description,
      locale: siteConfig.localeMeta[locale].ogLocale,
      alternateLocale: available.map((l) => siteConfig.localeMeta[l].ogLocale),
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}
