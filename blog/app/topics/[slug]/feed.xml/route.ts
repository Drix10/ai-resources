import { rssDocument } from '@/lib/feed';
import { absolute, SITE_URL } from '@/lib/site';
import { topicFeedItems } from '@/lib/topic-feed';
import { getTopics } from '@/lib/topics';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = getTopics()?.topics.find((t) => t.slug === slug);
  if (!topic) return new Response('Topic not found', { status: 404 });

  const channel = {
    title: `${topic.name} — Drix10 Blog`,
    // The topic page exists now, so the channel points at it instead of the Markdown source.
    pageUrl: absolute(`/topics/${topic.slug}`),
    feedUrl: absolute(`/topics/${topic.slug}/feed.xml`),
    description: topic.about,
  };
  return new Response(rssDocument(SITE_URL, topicFeedItems(topic.items), channel), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
