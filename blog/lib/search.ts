import { getAllArticles, getAllCategories, type ArticleSummary } from './markdown';
import { searchTerms, termTokens } from './terms';
import { paginate } from './paging';
import { findCategory, isRealDate, normalizeSourceHandle } from './filters';
import { sourceHandlesOf } from './api';

export type SortOption = 'newest' | 'quick' | 'alphabetical';

export interface SearchParams {
  q?: string;
  category?: string; // category name or slug
  sort?: SortOption | string;
  page?: number;
  limit?: number;
  since?: string; // YYYY-MM-DD: only digests published on or after this day
  until?: string; // YYYY-MM-DD: only digests published on or before this day
  source?: string; // X handle whose post is cited by the digest
}

export interface SearchResult {
  articles: ArticleSummary[];
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
}

const all = getAllArticles();

// One implementation behind both the home page (server-rendered) and /api/articles,
// so a shared URL and the API always agree.
export function searchArticles({ q = '', category = '', sort = 'newest', page = 1, limit = 20, since = '', until = '', source = '' }: SearchParams): SearchResult {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? Math.min(100, limit) : 20;
  const terms = searchTerms(q);

  const queryText = String(q ?? '');
  // A query that was supplied but has no searchable terms (blank, punctuation,
  // non-Latin) must match nothing, while an omitted query means no filter.
  const noSearchableTerms = terms === null || (queryText.length > 0 && terms.length === 0);
  let list = noSearchableTerms ? [] : all;
  if (since && isRealDate(since)) list = list.filter((a) => a.date >= since);
  if (until && isRealDate(until)) list = list.filter((a) => a.date <= until);
  if (source) {
    const handle = normalizeSourceHandle(source);
    list = handle ? list.filter((a) => sourceHandlesOf(a).has(handle)) : [];
  }
  if (category) {
    const cat = findCategory(category, getAllCategories());
    list = cat ? list.filter((a) => a.category === cat.name) : [];
  }
  if (terms?.length) {
    list = list.filter((a) => {
      // The generated keywords are already stripped to letters and digits, so the fields that keep their
      // punctuation are added back: that is what lets a symbol name survive as a token ("C++" is "cplusplus").
      const hay = `${a.searchKeywords || `${a.title} ${a.category} ${a.description}`} ${a.title} ${a.description} ${(a.items || []).join(' ')}`;
      // A term matches the start of a word ("robot" finds robots and robotics, "arm" does not find pharmacology).
      const tokens = termTokens(hay);
      return terms.every((t) => tokens.some((k) => k.startsWith(t)));
    });
  }

  if (sort === 'quick' || sort === 'quickest') list = [...list].sort((a, b) => a.readingTimeMinutes - b.readingTimeMinutes);
  else if (sort === 'alphabetical') list = [...list].sort((a, b) => a.title.localeCompare(b.title));

  const { items, totalPages, page: safePage } = paginate(list, page, safeLimit);
  return { articles: items, totalCount: list.length, totalPages, page: safePage, limit: safeLimit };
}
