import { cleanTitle, type ArticleSummary } from '@/lib/markdown';
import { SITE_URL } from '@/lib/site';
import { rssDocument } from '@/lib/feed';

export function archiveFeed(articles: ArticleSummary[], channel?: Parameters<typeof rssDocument>[2]) {
  const items = articles
    .slice(0, 150)
    .map((article) => {
      let pubDate = new Date().toUTCString();
      if (article.date) {
        const d = new Date(article.date);
        if (!isNaN(d.getTime())) pubDate = d.toUTCString();
      }
      return {
        title: cleanTitle(article.title),
        link: article.canonicalUrl || `${SITE_URL}/articles/${article.slug}`,
        pubDate,
        description: article.description,
        category: article.category,
      };
    });

  return new Response(rssDocument(SITE_URL, items, channel), {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
