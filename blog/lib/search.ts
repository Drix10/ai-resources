import { getAllArticles, getAllCategories, type ArticleSummary } from './markdown';
import { searchTerms } from './terms';
import { paginate } from './paging';
import { findCategory, isRealDate } from './filters';

export type SortOption = 'newest' | 'quick' | 'alphabetical';

export interface SearchParams {
  q?: string;
  category?: string; // category name or slug
  sort?: SortOption | string;
  page?: number;
  limit?: number;
  since?: string; // YYYY-MM-DD: only digests published on or after this day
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
export function searchArticles({ q = '', category = '', sort = 'newest', page = 1, limit = 20, since = '' }: SearchParams): SearchResult {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? Math.min(100, limit) : 20;
  const terms = searchTerms(q);

  let list = terms ? all : [];
  if (since && isRealDate(since)) list = list.filter((a) => a.date >= since);
  if (category) {
    const cat = findCategory(category, getAllCategories());
    list = cat ? list.filter((a) => a.category === cat.name) : [];
  }
  if (terms?.length) {
    list = list.filter((a) => {
      const hay = (a.searchKeywords || `${a.title} ${a.category} ${a.description}`).toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }

  if (sort === 'quick' || sort === 'quickest') list = [...list].sort((a, b) => a.readingTimeMinutes - b.readingTimeMinutes);
  else if (sort === 'alphabetical') list = [...list].sort((a, b) => a.title.localeCompare(b.title));

  const { items, totalPages, page: safePage } = paginate(list, page, safeLimit);
  return { articles: items, totalCount: list.length, totalPages, page: safePage, limit: safeLimit };
}
