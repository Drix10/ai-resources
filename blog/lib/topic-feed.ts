import type { FeedItem } from '@/lib/feed';
import { briefingHref } from '@/lib/signals';
import { absolute } from '@/lib/site';
import type { TopicItem } from '@/lib/topics';

export function topicFeedItems(items: TopicItem[]): FeedItem[] {
  return items
    .filter((item) => item.date && !Number.isNaN(Date.parse(item.date))) // undated or malformed: no "Invalid Date" in a feed
    .map(({ title, category, briefing, date }) => {
      const href = briefingHref({ briefing, category, headline: title, date, url: briefing });
      return {
        title,
        link: /^https?:\/\//i.test(href) ? href : absolute(href),
        pubDate: new Date(date).toUTCString(),
        description: title,
        category,
      };
    });
}
