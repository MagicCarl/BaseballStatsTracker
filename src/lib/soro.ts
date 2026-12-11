/**
 * Soro blog data access.
 *
 * Soro publishes the blog as a client-side embed script. Its article list and
 * article bodies are also served as JSON, which we fetch server-side so /blog
 * renders real, crawlable pages instead of relying on Google to run the widget.
 *
 * Every function fails soft (empty list / null) so a Soro outage degrades the
 * blog rather than breaking the build or the homepage.
 */

import sanitizeHtml from "sanitize-html";

const SORO_TOKEN = "8d385f99-7f5f-4586-9a39-bbfdefac99ae";
const SORO_API_BASE = "https://app.trysoro.com";

export const SORO_EMBED_SRC = `${SORO_API_BASE}/api/embed/${SORO_TOKEN}`;

/** Soro content changes at most daily; an hour keeps ISR cheap and fresh enough. */
const REVALIDATE_SECONDS = 3600;

export type SoroArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  /** Human-readable date, e.g. "July 8, 2026". */
  date: string;
  /** ISO 8601 timestamp. */
  isoDate: string;
  image: string | null;
};

/** Soro's paging should never get near this; it stops a bad totalPages looping. */
const MAX_PAGES = 20;

type SoroArticlesPage = { page?: number; totalPages?: number; articles?: unknown };

/**
 * Every article, read from Soro's paged JSON list (the same endpoint the embed
 * widget uses). Throws when Soro can't be read.
 *
 * This replaced parsing a `SORO_ARTICLES` literal out of the embed script: Soro
 * removed that literal in late 2026, which silently emptied the blog and made
 * every /blog/<slug> page a 404.
 */
async function loadSoroArticles(): Promise<SoroArticle[]> {
  const articles: SoroArticle[] = [];
  let totalPages = 1;

  for (let page = 1; page <= totalPages && page <= MAX_PAGES; page++) {
    const res = await fetch(`${SORO_EMBED_SRC}/articles?page=${page}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) throw new Error(`soro: article list page ${page} returned HTTP ${res.status}`);

    const data = (await res.json()) as SoroArticlesPage;
    if (!Array.isArray(data?.articles)) {
      // The last outage was exactly this: Soro changed its format and nothing
      // said so. Now it shows up as an error in the Vercel logs.
      throw new Error(`soro: article list page ${page} has no articles array; did Soro change its API?`);
    }

    articles.push(...(data.articles as SoroArticle[]));
    totalPages = typeof data.totalPages === "number" ? data.totalPages : 1;
  }

  return articles.filter((article) => article?.slug && article?.title && article?.id);
}

/** For the blog index, sitemap and build: an outage means an empty list, logged. */
export async function getSoroArticles(): Promise<SoroArticle[]> {
  try {
    return await loadSoroArticles();
  } catch (err) {
    console.error("soro: could not load the article list", err);
    return [];
  }
}

/**
 * One article, or null if Soro doesn't have it. Throws when Soro can't be read,
 * so an outage isn't mistaken for a deleted article: Next.js keeps serving the
 * last good copy of the page instead of caching a 404 for an hour.
 */
export async function getSoroArticle(slug: string): Promise<SoroArticle | null> {
  const articles = await loadSoroArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

/**
 * Article bodies come from a third party and render on our own domain, where
 * customers' login sessions live, so only plain article markup gets through.
 */
export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "a", "img",
      "strong", "b", "em", "i", "u", "ul", "ol", "li", "blockquote", "code", "pre",
      "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: { a: ["href", "title"], img: ["src", "alt"] },
    allowedSchemes: ["http", "https", "mailto"],
  });
}

/**
 * Soro's copy says the app does things it doesn't, and the articles can only be
 * edited in Soro, so swap those phrases when rendering. Unmatched phrases do nothing.
 */
// Empty since pitching stats shipped on 2026-11-27, which made the earlier corrections untrue.
const ARTICLE_CORRECTIONS: [string, string][] = [];

function correctArticleClaims(html: string): string {
  return ARTICLE_CORRECTIONS.reduce((body, [from, to]) => body.replaceAll(from, to), html);
}

/** Sanitized article body as an HTML string, or null if Soro can't serve it. */
export async function getSoroArticleContent(id: string): Promise<string | null> {
  try {
    const res = await fetch(`${SORO_EMBED_SRC}/article/${id}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;

    const data: unknown = await res.json();
    const content = (data as { content?: unknown })?.content;
    return typeof content === "string" ? correctArticleClaims(sanitizeArticleHtml(content)) : null;
  } catch {
    return null;
  }
}
