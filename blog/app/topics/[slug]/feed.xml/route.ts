import { rssDocument } from '@/lib/feed';
import { absolute, SITE_URL } from '@/lib/site';
import { topicFeedItems } from '@/lib/topic-feed';
import { getTopics } from '@/lib/topics';

export function GET(_request: Request, { params }: { params: { slug: string } }) {
  const topic = getTopics()?.topics.find((t) => t.slug === params.slug);
  if (!topic) return new Response('Topic not found', { status: 404 });

  const channel = {
    title: `${topic.name} — Drix10 Blog`,
    pageUrl: `https://github.com/Drix10/ai-resources/blob/main/topics/${topic.slug}.md`,
    feedUrl: absolute(`/topics/${topic.slug}/feed.xml`),
  };
  return new Response(rssDocument(SITE_URL, topicFeedItems(topic.items), channel), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
