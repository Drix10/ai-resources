import { rssDocument } from '@/lib/feed';
import { absolute, SITE_URL } from '@/lib/site';
import { timelineFeedItems } from '@/lib/timeline-feed';
import { getTopics } from '@/lib/topics';

// Built once per deploy, like the content it reads. Next 15 no longer does this for GET handlers by default.
export const dynamic = 'force-static';

export function GET() {
  const pageUrl = absolute('/timeline');
  const channel = {
    title: 'AI release timeline — Drix10 Blog',
    pageUrl,
    feedUrl: `${pageUrl}/feed.xml`,
  };
  return new Response(rssDocument(SITE_URL, timelineFeedItems(getTopics()?.timeline ?? []), channel), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
