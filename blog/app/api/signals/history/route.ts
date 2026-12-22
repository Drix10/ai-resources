import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { getWeeks } from '@/lib/weekly';
import { API_HEADERS, LICENSE_NOTE } from '@/lib/api';

// Public JSON API: the last 12 weeks of signals, each as published that week, newest first, so a client can see
// how a name's coverage moved (see SIGNALS.md for the method). ?weeks= keeps the newest N (1-12, default 12); a
// value that is not a whole number in that range is a 400, so a caller can tell it did not work.
// Response: { weeks: [{ asOf, stories, rising, mostCovered }], total, license }. Before the first build: no weeks.
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`signals-history:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const raw = (request.nextUrl.searchParams.get('weeks') || '').trim();
  let count = 12;
  if (raw) {
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 12) {
      return NextResponse.json({ error: `weeks must be a whole number from 1 to 12, got "${raw}"` }, { status: 400, headers: API_HEADERS });
    }
    count = parsed;
  }
  const weeks = getWeeks().slice(0, count);
  return NextResponse.json({ weeks, total: weeks.length, license: LICENSE_NOTE }, { headers: API_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
