import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { searchArticles } from '@/lib/search';
import { findSummary, getAllCategories } from '@/lib/markdown';
import { API_HEADERS, LICENSE_NOTE, NOT_FOUND_HEADERS, toApiItem } from '@/lib/api';
import { findCategory, isRealDate, parseLimit } from '@/lib/filters';

// Public JSON API (documented in the repository README, "Use it from your agent"):
//   ?q=        words that must all appear (title, headlines, opening text)
//   ?category= category name or slug (see /api/categories)
//   ?since=    YYYY-MM-DD, only briefings published on or after that day
//   ?limit=    1-100 (default 20); ?latest=N is the same as ?limit=N
//   ?page=     page number; ?sort= newest (default) | quick | alphabetical
//   ?slug= or ?url=  one briefing, with its full Markdown in `content`
// Response: { items: ApiItem[], total, page, limit, totalPages, license }
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`search:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }

  const p = request.nextUrl.searchParams;
  const one = (p.get('slug') || p.get('url') || '').trim().slice(0, 300);
  if (one) {
    const path = one.replace(/^https?:\/\/[^/]+/i, '').replace(/^\/?(articles\/)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
    const summary = findSummary(path.split('/').filter(Boolean));
    if (!summary) return NextResponse.json({ error: 'Briefing not found', items: [] }, { status: 404, headers: NOT_FOUND_HEADERS });
    return NextResponse.json({ items: [toApiItem(summary, true)], total: 1, page: 1, limit: 1, totalPages: 1, license: LICENSE_NOTE }, { headers: API_HEADERS });
  }

  // A filter that cannot be applied is a 400, so a caller can tell it did not work.
  const category = (p.get('category') || '').trim().slice(0, 80);
  if (category && !findCategory(category, getAllCategories())) {
    const categories = getAllCategories().map((c) => c.slug);
    return NextResponse.json({ error: `Unknown category "${category}". Valid slugs: ${categories.join(', ')}`, categories }, { status: 400, headers: API_HEADERS });
  }
  const since = (p.get('since') || '').trim().slice(0, 40); // long enough that trailing junk is not cut off and accepted
  if (since && !isRealDate(since)) {
    return NextResponse.json({ error: `since must be a real date in YYYY-MM-DD form, got "${since}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }
  const rawLimit = p.get('limit') || p.get('latest') || '';
  const limit = rawLimit ? parseLimit(rawLimit) : 20;
  if (limit === null) {
    return NextResponse.json({ error: `limit must be a whole number from 1 to 100, got "${rawLimit}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }

  const rawPage = parseInt(p.get('page') || '1', 10);
  const result = searchArticles({
    q: p.get('q') || p.get('search') || '',
    category,
    sort: p.get('sort') || 'newest',
    since,
    page: Number.isInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 10000) : 1,
    limit,
  });

  return NextResponse.json(
    {
      items: result.articles.map((a) => toApiItem(a)),
      total: result.totalCount,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      license: LICENSE_NOTE,
    },
    { headers: API_HEADERS },
  );
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
