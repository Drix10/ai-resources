import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { getMovements } from '@/lib/movements';
import { API_HEADERS, LICENSE_NOTE } from '@/lib/api';

// Public JSON API: the current accelerating topics, newest computation first.
// ?category= filters to one category slug or name; ?limit= caps the list (default 20).
// Response: { builtOn, movements: [{ key, title, category, stage, ladder, briefings, days, latest, samples }] }
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(`signals:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const p = request.nextUrl.searchParams;
  const file = getMovements();
  if (!file) {
    return NextResponse.json({ builtOn: null, movements: [], license: LICENSE_NOTE }, { headers: API_HEADERS });
  }
  const category = (p.get('category') || '').trim().toLowerCase().slice(0, 80);
  const limit = Math.min(Math.max(parseInt(p.get('limit') || '20', 10) || 20, 1), 100);
  const items = file.movements
    .filter(
      (m) =>
        !category ||
        m.category.toLowerCase() === category ||
        m.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') === category,
    )
    .slice(0, limit);
  return NextResponse.json({ builtOn: file.builtOn, movements: items, license: LICENSE_NOTE }, { headers: API_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
