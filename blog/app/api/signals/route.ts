import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { getSignals, isStale } from '@/lib/signals';
import { API_HEADERS, LICENSE_NOTE } from '@/lib/api';

// Public JSON API: what is accelerating in AI this week (see SIGNALS.md for the method).
// ?category= keeps rising names covered in that category (slug or name); ?limit= caps `rising` (1-100, default 20).
// Response: { asOf, stale, stories, rising: [{ name, stage, stories, expected, weeks, accounts, categories, samples }],
//             mostCovered: [{ name, stories, weeks }], license }. stale: no briefing in the 8 days before the request,
//             so the counts describe the week to asOf, not this one. Before the first build: asOf null, empty lists.
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`signals:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const p = request.nextUrl.searchParams;
  const file = getSignals();
  if (!file) {
    return NextResponse.json({ asOf: null, stale: false, stories: 0, rising: [], mostCovered: [], license: LICENSE_NOTE }, { headers: API_HEADERS });
  }
  const category = (p.get('category') || '').trim().toLowerCase().slice(0, 80);
  const limit = Math.min(Math.max(parseInt(p.get('limit') || '20', 10) || 20, 1), 100);
  const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const rising = file.rising
    .filter((s) => !category || s.categories.some((c) => c.toLowerCase() === category || slug(c) === category))
    .slice(0, limit);
  return NextResponse.json({ asOf: file.asOf, stale: isStale(file.asOf), stories: file.stories, rising, mostCovered: file.mostCovered, license: LICENSE_NOTE }, { headers: API_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
