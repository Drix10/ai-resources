import { xml, type FeedItem } from '@/lib/feed';
import { briefingHref } from '@/lib/signals';
import { absolute } from '@/lib/site';
import type { TopicItem } from '@/lib/topics';

export function timelineFeedItems(releases: TopicItem[]): FeedItem[] {
  return releases
    .filter((item) => !Number.isNaN(Date.parse(item.date)))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 20)
    .map(({ title, date, category, briefing }) => {
      const href = briefingHref({ headline: title, date, category, briefing, url: briefing });
      return {
        title,
        link: /^https?:\/\//i.test(href) ? href : absolute(href),
        pubDate: new Date(date).toUTCString(),
        description: xml(`Release in ${category}.`),
        category,
      };
    });
}
