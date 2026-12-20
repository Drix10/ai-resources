import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { getSignals, isStale } from '@/lib/signals';
import { API_HEADERS, LICENSE_NOTE, NOT_FOUND_HEADERS } from '@/lib/api';
import { findCategory, inSignalCategory, parseLimit } from '@/lib/filters';
import { getAllCategories } from '@/lib/markdown';

// Public JSON API: what is accelerating in AI this week (see SIGNALS.md for the method).
// ?category= keeps the rising and most covered names covered in that category (slug or name), as /api/articles
// does; an unknown category is a 400 listing the valid slugs. ?limit= caps `rising` (1-100, default 20).
// Response: { asOf, stale, stories, rising: [{ name, stage, stories, expected, weeks, accounts, categories, samples }],
//             mostCovered: [{ name, stories, weeks, categories }], license }. stale: no briefing in the 8 days before the request,
//             so the counts describe the week to asOf, not this one. Before the first build: asOf null, empty lists.
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`signals:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const p = request.nextUrl.searchParams;
  // A filter that cannot be applied is a 400, so a caller can tell it did not work.
  const raw = (p.get('category') || '').trim().slice(0, 80);
  const found = raw ? findCategory(raw, getAllCategories()) : null;
  if (raw && !found) {
    const categories = getAllCategories().map((c) => c.slug);
    // A category that does not exist today can exist tomorrow, so a CDN must not keep the 400.
    return NextResponse.json({ error: `Unknown category "${raw}". Valid slugs: ${categories.join(', ')}`, categories }, { status: 400, headers: NOT_FOUND_HEADERS });
  }
  const rawLimit = p.get('limit') || '';
  const limit = rawLimit ? parseLimit(rawLimit) : 20;
  if (limit === null) {
    return NextResponse.json({ error: `limit must be a whole number of at least 1 (values above 100 are capped at 100), got "${rawLimit}"` }, { status: 400, headers: API_HEADERS });
  }
  const file = getSignals();
  if (!file) {
    return NextResponse.json({ asOf: null, stale: false, stories: 0, rising: [], mostCovered: [], license: LICENSE_NOTE }, { headers: API_HEADERS });
  }
  const rising = file.rising.filter((s) => inSignalCategory(s.categories, found)).slice(0, limit);
  const mostCovered = file.mostCovered.filter((m) => inSignalCategory(m.categories, found));
  return NextResponse.json({ asOf: file.asOf, stale: isStale(file.asOf), stories: file.stories, rising, mostCovered, license: LICENSE_NOTE }, { headers: API_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
