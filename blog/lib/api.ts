import { cleanTitle, getArticleSource, stripFooter, type ArticleSummary } from './markdown';
import { absolute } from './site';
import { CACHE_HIT, CACHE_NOT_FOUND } from './cache';

// The public, documented shape of one briefing in /api/articles, /api/categories and /llms/*.txt.
export interface ApiItem {
  title: string;
  url: string;
  slug: string;
  category: string;
  categorySlug: string;
  date: string;
  description: string;
  headlines: string[];
  sources: { title: string; url: string }[];
  content?: string;
}

export const LICENSE_NOTE = 'Data: github.com/Drix10/ai-resources (CC BY 4.0)';

// Any site or agent may read the API. Content changes only when the site is redeployed: browsers
// may reuse a hit for 10 minutes, shared caches for a day, and stale-while-revalidate bounds how
// long an old copy is served after that. Errors such as 404 use NOT_FOUND_HEADERS instead.
export const API_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': CACHE_HIT,
};

export const NOT_FOUND_HEADERS = { ...API_HEADERS, 'Cache-Control': CACHE_NOT_FOUND };

// Sources are read from each digest's file once per process, not on every request.
const sourcesCache = new WeakMap<ArticleSummary, { title: string; url: string }[]>();
function sourcesOf(a: ArticleSummary): { title: string; url: string }[] {
  let sources = sourcesCache.get(a);
  if (!sources) {
    sources = extractSources(getArticleSource(a));
    sourcesCache.set(a, sources);
  }
  return sources;
}

const sourceHandlesCache = new WeakMap<ArticleSummary, Set<string>>();

// The first path segment of an x.com link is an account only if it is a possible handle (letters, digits and
// underscores, at most 15) and not one of X's own routes: x.com/hashtag/AI, x.com/i/web/status/1, x.com/search?q=...
const X_ROUTES = new Set(['i', 'hashtag', 'search', 'home', 'explore', 'intent', 'share', 'settings', 'messages', 'notifications', 'compose', 'login', 'logout', 'tos', 'privacy', 'about', 'download', 'jobs']);
const isAccountHandle = (h: string) => /^[a-z0-9_]{1,15}$/.test(h) && !X_ROUTES.has(h);

// X/Twitter handles a digest cites as sources (lowercase, without @).
export function sourceHandlesOf(a: ArticleSummary): Set<string> {
  let handles = sourceHandlesCache.get(a);
  if (!handles) {
    handles = new Set<string>();
    for (const { url } of sourcesOf(a)) {
      try {
        const u = new URL(url);
        if (!/^(?:www\.|mobile\.)?(?:x|twitter)\.com$/i.test(u.hostname)) continue;
        const handle = u.pathname.split('/').filter(Boolean)[0]?.replace(/^@/, '').toLowerCase();
        if (handle && isAccountHandle(handle)) handles.add(handle);
      } catch { /* malformed source URL */ }
    }
    sourceHandlesCache.set(a, handles);
  }
  return handles;
}

// Outbound links of a digest (images and links back to this site are left out).
export function extractSources(markdown: string): { title: string; url: string }[] {
  const seen = new Set<string>();
  const out: { title: string; url: string }[] = [];
  for (const m of stripFooter(markdown).matchAll(/(!?)\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g)) {
    const [, bang, text, url] = m;
    if (bang || seen.has(url) || /^https?:\/\/(www\.)?blogs\.drix10\.com/i.test(url)) continue;
    seen.add(url);
    out.push({ title: text.trim() || url, url });
  }
  return out;
}

export function toApiItem(a: ArticleSummary, withContent = false): ApiItem {
  return {
    title: cleanTitle(a.title),
    url: a.canonicalUrl || absolute(`/articles/${a.slug}`),
    slug: a.slug,
    category: a.category,
    categorySlug: a.categorySlug,
    date: a.date,
    description: a.description,
    headlines: a.items || [],
    sources: sourcesOf(a),
    ...(withContent ? { content: stripFooter(getArticleSource(a)) } : {}),
  };
}
