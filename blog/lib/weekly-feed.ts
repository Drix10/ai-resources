import { xml, type FeedItem } from '@/lib/feed';
import { absolute } from '@/lib/site';
import type { Week } from '@/lib/weekly';

export function weeklyFeedItems(weeks: Week[]): FeedItem[] {
  return weeks.filter((week) => !Number.isNaN(Date.parse(week.asOf))).map(({ asOf, stories, rising, mostCovered }) => {
    const names = rising.slice(0, 3).map((item) => item.name).join(', ');
    const comparisons = rising.map((item) => `${item.name} (${item.stories} vs ${item.expected} expected)`);
    const covered = mostCovered.map((item) => `${item.name} (${item.stories})`);
    return {
      title: `Week to ${asOf}: ${names || 'No rising names'}`,
      link: `${absolute('/weekly')}#week-${asOf}`,
      pubDate: new Date(asOf).toUTCString(),
      // RSS readers can interpret the description as HTML inside the CDATA section.
      description: xml(`${stories} ${stories === 1 ? 'story' : 'stories'}. Rising: ${comparisons.join(', ') || 'none'}. Most covered: ${covered.join(', ') || 'none'}.`),
      category: 'Signals',
    };
  });
}
