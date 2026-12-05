import type { MetadataRoute } from "next";
import { locales } from "@/lib/site-config";
import { absoluteUrl, allPageKeys, pathFor } from "@/lib/routes";
import { alternatesFor, languageAlternates } from "@/lib/seo";
import { blogPostIds, blogPostPath, postLocales } from "@/lib/blog-routes";
import { getBlogPost } from "@/lib/i18n";
import { FREE_FIRE_NAMES_PATH } from "@/lib/routes";

/**
 * One <url> per page per language, each with xhtml:link hreflang alternates
 * to all language versions + x-default (identical to the <head> tags).
 *
 * lastmod is only sent for blog posts, whose dates are real. Google ignores
 * lastmod site-wide once it finds it inaccurate, so pages without a tracked
 * modification date leave it out rather than all sharing one made-up date.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = allPageKeys.flatMap((key) =>
    locales.map((locale) => ({
      url: absoluteUrl(pathFor(locale, key)),
      changeFrequency: key === "home" ? ("weekly" as const) : ("monthly" as const),
      priority: key === "home" ? 1 : ["privacy", "terms", "cookies", "disclaimer", "contact"].includes(key) ? 0.3 : 0.8,
      alternates: { languages: languageAlternates(key) },
    })),
  );
  const posts = blogPostIds.flatMap((id) =>
    postLocales(id).map((locale) => ({
      url: absoluteUrl(blogPostPath(locale, id)!),
      lastModified: new Date(`${getBlogPost(locale, id).published}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: alternatesFor((l) => blogPostPath(l, id)) },
    })),
  );
  // Spanish-only pages outside the registry.
  const spanishOnly = [
    {
      url: absoluteUrl(FREE_FIRE_NAMES_PATH),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: alternatesFor((l) => (l === "es" ? FREE_FIRE_NAMES_PATH : null)) },
    },
  ];
  return [...pages, ...posts, ...spanishOnly];
}
