import { rssDocument } from '@/lib/feed';
import { absolute, SITE_URL } from '@/lib/site';
import { getWeeks } from '@/lib/weekly';
import { weeklyFeedItems } from '@/lib/weekly-feed';

// Built once per deploy, like the content it reads. Next 15 no longer does this for GET handlers by default.
export const dynamic = 'force-static';

export function GET() {
  const pageUrl = absolute('/weekly');
  const channel = {
    title: 'Weekly signals — Drix10 Blog',
    pageUrl,
    feedUrl: `${pageUrl}/feed.xml`,
  };
  return new Response(rssDocument(SITE_URL, weeklyFeedItems(getWeeks()), channel), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
