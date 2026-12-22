import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { getTopics } from '@/lib/topics';
import { apiReleases } from '@/lib/timeline-api';
import { API_HEADERS, LICENSE_NOTE } from '@/lib/api';

// Public JSON API: the model and product releases the blog shows at /timeline, from the topics file the daily build
// writes (newest 200). ?month=YYYY-MM keeps one month, ?limit= caps the list (1-200, default 50); a malformed value
// is a 400 so a caller can tell the filter did not work, and a month with no releases is an empty list.
// Response: { releases: [{ date, title, category, url }], total, license }. total counts every release the filter
// matched, before the limit.
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`timeline:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const p = request.nextUrl.searchParams;
  const rawMonth = (p.get('month') || '').trim();
  if (rawMonth && !/^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth)) {
    return NextResponse.json({ error: `month must be a calendar month in YYYY-MM form, got "${rawMonth}"` }, { status: 400, headers: API_HEADERS });
  }
  const rawLimit = (p.get('limit') || '').trim();
  let limit = 50;
  if (rawLimit) {
    const parsed = Number(rawLimit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 200) {
      return NextResponse.json({ error: `limit must be a whole number from 1 to 200, got "${rawLimit}"` }, { status: 400, headers: API_HEADERS });
    }
    limit = parsed;
  }
  const items = getTopics()?.timeline ?? [];
  const releases = apiReleases(items, { month: rawMonth, limit });
  const matching = rawMonth ? items.filter((item) => item.date.startsWith(rawMonth)).length : items.filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.date)).length;
  return NextResponse.json({ releases, total: matching, license: LICENSE_NOTE }, { headers: API_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
