/**
 * Blog post registry: each post has a localized slug for every language it is
 * published in. A post may exist in only some languages (e.g. a Spanish-only
 * seasonal post): leave the other locales out and it simply isn't published there.
 * Client-safe (no server imports) so the language switcher can use it.
 *
 * To add a post: add its id + slugs here, then its content in data/{lang}/blog.ts
 * for exactly the languages listed (checked at build time by getPostsFor()).
 */
import { locales, type Locale } from "./site-config";
import type { StylePageKey } from "./routes";

export const blogPostIds = [
  "valentines",
  "whatsappFormatting",
  "birthday",
  "newYear2027",
  "christmas",
  "instagramBio",
  "squareBoxes",
  "freeFireNick",
] as const;
export type BlogPostId = (typeof blogPostIds)[number];

export const blogSlugs: Record<BlogPostId, Partial<Record<Locale, string>>> = {
  valentines: {
    es: "feliz-san-valentin-letras-bonitas",
    // Brazil's Valentine's Day is "Dia dos Namorados" (June 12), the term Brazilians search for.
    pt: "feliz-dia-dos-namorados-letras-bonitas",
    en: "happy-valentines-day-fancy-text",
  },
  whatsappFormatting: {
    es: "como-poner-negrita-cursiva-tachado-whatsapp",
    pt: "como-colocar-negrito-italico-riscado-whatsapp",
    en: "whatsapp-bold-italic-strikethrough",
  },
  birthday: {
    es: "feliz-cumpleanos-letras-bonitas",
    pt: "feliz-aniversario-letras-bonitas",
    en: "happy-birthday-fancy-text",
  },
  newYear2027: {
    es: "feliz-ano-nuevo-2027-letras-bonitas",
    pt: "feliz-ano-novo-2027-letras-bonitas",
    en: "happy-new-year-2027-fancy-text",
  },
  christmas: {
    es: "feliz-navidad-letras-bonitas",
    pt: "feliz-natal-letras-bonitas",
    en: "merry-christmas-fancy-text",
  },
  instagramBio: {
    es: "letras-bonitas-biografia-instagram",
    pt: "letras-bonitas-bio-instagram",
    en: "fancy-fonts-instagram-bio",
  },
  squareBoxes: {
    es: "por-que-letras-se-ven-como-cuadritos",
    pt: "por-que-letras-aparecem-como-quadradinhos",
    en: "why-fancy-text-shows-boxes",
  },
  freeFireNick: {
    es: "ideas-nick-free-fire-simbolos",
    pt: "ideias-nick-free-fire-simbolos",
    en: "free-fire-nickname-ideas-symbols",
  },
};

/** Languages a post is published in. */
export function postLocales(id: BlogPostId): Locale[] {
  return locales.filter((l) => blogSlugs[id][l] !== undefined);
}

/** Post ids published in a language, in registry order. */
export function postIdsIn(locale: Locale): BlogPostId[] {
  return blogPostIds.filter((id) => blogSlugs[id][locale] !== undefined);
}

/**
 * Public path of a post, e.g. blogPostPath("pt", "squareBoxes") -> "/pt/blog/por-que-…".
 * Returns null if the post isn't published in that language.
 */
export function blogPostPath(locale: Locale, id: BlogPostId): string | null {
  const slug = blogSlugs[id][locale];
  if (slug === undefined) return null;
  const prefix = locale === "es" ? "" : `/${locale}`;
  return `${prefix}/blog/${slug}`;
}

export function postIdFromSlug(locale: Locale, slug: string): BlogPostId | null {
  for (const id of blogPostIds) if (blogSlugs[id][locale] === slug) return id;
  return null;
}

/**
 * Posts linked from each style/platform page ("Related guides"), most relevant
 * first. Posts not published in a page's language are skipped, and at most two
 * are shown. These links give every post internal links from topical pages
 * (not only from the blog index), which helps crawling and indexing.
 */
export const postsForPage: Record<StylePageKey, BlogPostId[]> = {
  cursive: ["birthday", "christmas"],
  gothic: ["newYear2027", "christmas"],
  small: ["instagramBio", "squareBoxes"],
  strike: ["whatsappFormatting", "squareBoxes"],
  nick: ["freeFireNick", "instagramBio"],
  freefire: ["freeFireNick", "squareBoxes"],
  instagram: ["instagramBio", "birthday"],
  tiktok: ["instagramBio", "birthday"],
  whatsapp: ["whatsappFormatting", "birthday"],
  discord: ["squareBoxes", "freeFireNick"],
  bold: ["whatsappFormatting", "instagramBio"],
  italic: ["whatsappFormatting", "instagramBio"],
  bubble: ["birthday", "newYear2027"],
  square: ["squareBoxes", "freeFireNick"],
  underline: ["whatsappFormatting", "squareBoxes"],
  upsideDown: ["squareBoxes", "birthday"],
  weird: ["squareBoxes", "freeFireNick"],
  symbols: ["christmas", "newYear2027"],
  aesthetic: ["instagramBio", "valentines"],
  gamer: ["freeFireNick", "squareBoxes"],
  kaomoji: ["valentines", "birthday"],
};
