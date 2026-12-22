import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { searchArticles } from '@/lib/search';
import { findSummary, getAllCategories } from '@/lib/markdown';
import { API_HEADERS, LICENSE_NOTE, NOT_FOUND_HEADERS, toApiItem } from '@/lib/api';
import { SORT_VALUES, findCategory, isRealDate, parseLimit, parsePage, parseSort } from '@/lib/filters';

// Public JSON API (documented in the repository README, "Use it from your agent"):
//   ?q=        words that must all appear (title, headlines, opening text)
//   ?category= category name or slug (see /api/categories)
//   ?since=    YYYY-MM-DD, only briefings published on or after that day
//   ?until=    YYYY-MM-DD, only briefings published on or before that day
//   ?source=   X handle whose post is cited as a source
//   ?limit=    1-100 (default 20); ?latest=N is the same as ?limit=N
//   ?page=     page number (1-based); ?sort= newest (default) | quick | quickest | alphabetical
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
    let path = one
      .replace(/^https?:\/\/(?:github\.com\/Drix10\/ai-resources\/blob\/main|raw\.githubusercontent\.com\/Drix10\/ai-resources\/main)\//i, '')
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/^\/?(articles\/)?/, '')
      .replace(/[?#].*$/, '')
      .replace(/\/+$/, '');
    try {
      path = decodeURIComponent(path);
    } catch {
      path = path.replace(/%20/gi, ' ');
    }
    const summary = findSummary(path.split('/').filter(Boolean));
    if (!summary) return NextResponse.json({ error: 'Briefing not found', items: [] }, { status: 404, headers: NOT_FOUND_HEADERS });
    return NextResponse.json({ items: [toApiItem(summary, true)], total: 1, page: 1, limit: 1, totalPages: 1, license: LICENSE_NOTE }, { headers: API_HEADERS });
  }

  // A filter that cannot be applied is a 400, so a caller can tell it did not work.
  const category = (p.get('category') || '').trim().slice(0, 80);
  if (category && !findCategory(category, getAllCategories())) {
    const categories = getAllCategories().map((c) => c.slug);
    // A category that does not exist today can exist tomorrow, so a CDN must not keep the 400.
    return NextResponse.json({ error: `Unknown category "${category}". Valid slugs: ${categories.join(', ')}`, categories }, { status: 400, headers: NOT_FOUND_HEADERS });
  }
  const since = (p.get('since') || '').trim().slice(0, 40); // long enough that trailing junk is not cut off and accepted
  if (since && !isRealDate(since)) {
    return NextResponse.json({ error: `since must be a real date in YYYY-MM-DD form, got "${since}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }
  const until = (p.get('until') || '').trim().slice(0, 40);
  if (until && !isRealDate(until)) {
    return NextResponse.json({ error: `until must be a real date in YYYY-MM-DD form, got "${until}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }
  if (since && until && since > until) {
    return NextResponse.json({ error: `since is after until (${since} > ${until})`, items: [] }, { status: 400, headers: NOT_FOUND_HEADERS });
  }
  const source = (p.get('source') || '').trim().slice(0, 80);
  const rawLimit = p.get('limit') || p.get('latest') || '';
  const limit = rawLimit ? parseLimit(rawLimit) : 20;
  if (limit === null) {
    return NextResponse.json({ error: `limit must be a whole number from 1 to 100, got "${rawLimit}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }

  const rawSort = (p.get('sort') || '').trim();
  const sort = rawSort ? parseSort(rawSort) : 'newest';
  if (sort === null) {
    return NextResponse.json({ error: `sort must be one of ${SORT_VALUES.join(', ')}, got "${rawSort}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }

  const rawPage = (p.get('page') || '').trim();
  const page = rawPage ? parsePage(rawPage) : 1;
  if (page === null) {
    return NextResponse.json({ error: `page must be a whole number of at least 1, got "${rawPage}"`, items: [] }, { status: 400, headers: API_HEADERS });
  }

  const result = searchArticles({
    q: p.get('q') || p.get('search') || '',
    category,
    sort,
    since,
    until,
    source,
    page,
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
