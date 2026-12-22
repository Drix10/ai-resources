import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { API_HEADERS, LICENSE_NOTE } from '@/lib/api';
import { getTopics } from '@/lib/topics';

// Public JSON API: the full list of topics with their counts, without
// individual items (use GET /api/topics/{slug} for those). Missing data
// returns an empty list, not an error.
// Response: { topics: [{ slug, name, about, count, newest }], license }
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`topics:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const file = getTopics();
  const topics = (file?.topics ?? []).map(({ slug, name, about, count, newest }) => ({ slug, name, about, count, newest }));
  return NextResponse.json({ topics, license: LICENSE_NOTE }, { headers: API_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
