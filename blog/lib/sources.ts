import { sourceHandlesOf } from './api';
import { getAllArticles, type ArticleSummary } from './markdown';

export interface SourceIndexEntry {
  handle: string;
  count: number;
  newestDate: string;
  categories: string[];
}

export function buildSourceIndex(articles: ArticleSummary[]): SourceIndexEntry[] {
  const byHandle = new Map<
    string,
    { count: number; newestDate: string; categories: Set<string> }
  >();

  for (const article of articles) {
    const handles = sourceHandlesOf(article);
    if (handles.size === 0) continue;

    for (const raw of handles) {
      const handle = raw.replace(/^@/, '').toLowerCase();
      if (!handle) continue;

      const existing = byHandle.get(handle);
      if (!existing) {
        byHandle.set(handle, {
          count: 1,
          newestDate: article.date,
          categories: new Set(article.categorySlug ? [article.categorySlug] : []),
        });
      } else {
        existing.count += 1;
        if (article.date > existing.newestDate) {
          existing.newestDate = article.date;
        }
        if (article.categorySlug) {
          existing.categories.add(article.categorySlug);
        }
      }
    }
  }

  return Array.from(byHandle.entries())
    .map(([handle, info]) => ({
      handle,
      count: info.count,
      newestDate: info.newestDate,
      categories: Array.from(info.categories).sort(),
    }))
    .sort((a, b) => b.count - a.count || b.newestDate.localeCompare(a.newestDate) || a.handle.localeCompare(b.handle));
}

let cachedIndex: SourceIndexEntry[] | null = null;

export function getSourceIndex(): SourceIndexEntry[] {
  if (!cachedIndex) {
    cachedIndex = buildSourceIndex(getAllArticles());
  }
  return cachedIndex;
}

// The accounts a page lists: the index is already ordered by briefing count, so this only caps it. Kept here rather
// than in the page so the cap and the order can be tested without rendering.
export function topSources(index: SourceIndexEntry[], limit = 100): SourceIndexEntry[] {
  return index.slice(0, Math.max(0, limit));
}
