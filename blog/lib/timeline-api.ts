import type { TopicItem } from './topics';
import { briefingHref } from './signals';
import { absolute } from './site';

// One release as /api/timeline returns it: the briefing's own page on this site, absolute, as briefingHref()
// builds it for the signals API.
export interface ApiRelease {
  date: string;
  title: string;
  category: string;
  url: string;
}

// The newest releases, newest first, optionally one month (YYYY-MM) and capped. Kept out of the route because a
// Next.js route file may only export its handlers, and a test needs to pass a fixed fixture: the topics file moves
// every day.
export function apiReleases(items: TopicItem[], { month = '', limit = 50 }: { month?: string; limit?: number } = {}): ApiRelease[] {
  const dated = items.filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.date));
  const matching = month ? dated.filter((item) => item.date.startsWith(month)) : dated;
  matching.sort((a, b) => b.date.localeCompare(a.date));
  return matching.slice(0, limit).map((item) => {
    // A briefing the blog does not have yet comes back as its GitHub link, already absolute.
    const href = briefingHref({ headline: item.title, date: item.date, category: item.category, url: '', briefing: item.briefing });
    return { date: item.date, title: item.title, category: item.category, url: /^https?:\/\//i.test(href) ? href : absolute(href) };
  });
}
