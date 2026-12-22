import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { briefingHref } from '@/lib/signals';
import { API_HEADERS, LICENSE_NOTE, NOT_FOUND_HEADERS } from '@/lib/api';
import { parseLimit } from '@/lib/filters';
import { absolute } from '@/lib/site';
import { getTopics } from '@/lib/topics';

// Public JSON API: one topic and the briefings that mention it, newest first, as the
// topic page shows them. ?limit= caps `items` (1-100, default 20; a larger value is
// capped at 100, as /api/signals does). Each item keeps its GitHub `briefing` link and
// gains `url`, the same briefing on this blog as an absolute URL, so callers do not
// have to build it. An unknown slug is a 404 listing the valid slugs.
// Response: { slug, name, about, count, newest, items: [{ date, title, category, briefing, url }], license }
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> | { slug: string } },
) {
  const rate = checkRateLimit(`topics:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  const rawLimit = request.nextUrl.searchParams.get('limit') || '';
  const limit = rawLimit ? parseLimit(rawLimit) : 20;
  if (limit === null) {
    return NextResponse.json({ error: `limit must be a whole number of at least 1 (values above 100 are capped at 100), got "${rawLimit}"` }, { status: 400, headers: API_HEADERS });
  }
  const { slug } = await Promise.resolve(context.params);
  const needle = slug.toLowerCase();
  const topics = getTopics()?.topics ?? [];
  const topic = topics.find((t) => t.slug === needle);
  if (!topic) {
    const slugs = topics.map((t) => t.slug);
    // A topic that does not exist today can exist tomorrow, so a CDN must not keep the 404.
    return NextResponse.json({ error: `Unknown topic "${slug}". Valid slugs: ${slugs.join(', ')}`, topics: slugs }, { status: 404, headers: NOT_FOUND_HEADERS });
  }
  const items = topic.items.slice(0, limit).map((item) => {
    const href = briefingHref({ briefing: item.briefing, category: item.category, headline: item.title, date: item.date, url: item.briefing });
    return { ...item, url: /^https?:\/\//i.test(href) ? href : absolute(href) };
  });
  return NextResponse.json(
    { slug: topic.slug, name: topic.name, about: topic.about, count: topic.count, newest: topic.newest, items, license: LICENSE_NOTE },
    { headers: API_HEADERS },
  );
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
