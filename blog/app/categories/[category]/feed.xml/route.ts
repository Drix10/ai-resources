import { archiveFeed } from '@/lib/archive-feed';
import { getAllArticles, getAllCategories } from '@/lib/markdown';
import { absolute, topicHref } from '@/lib/site';

export async function GET(_request: Request, { params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const topic = getAllCategories().find((c) => c.slug === category);
  if (!topic) return new Response('Category not found', { status: 404 });

  const pageUrl = absolute(topicHref(topic.slug));
  return archiveFeed(getAllArticles().filter((article) => article.categorySlug === topic.slug), {
    title: `${topic.name} — Drix10 Blog`,
    pageUrl,
    feedUrl: `${pageUrl}/feed.xml`,
  });
}
