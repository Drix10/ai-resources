import type { Metadata } from 'next';
import { briefingHref } from '@/lib/signals';
import { absolute } from '@/lib/site';
import { groupByMonth } from '@/lib/timeline';
import { getTopics } from '@/lib/topics';

export const metadata: Metadata = {
  title: 'AI release timeline',
  description: 'Follow model and product releases by month, with links to the original briefings.',
  alternates: {
    canonical: absolute('/timeline'),
    types: { 'application/rss+xml': absolute('/timeline/feed.xml') },
  },
};

export const revalidate = false;

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export default function TimelinePage() {
  const groups = groupByMonth(getTopics()?.timeline ?? []);

  return (
    <div className="max-w-[54rem]">
      <h1 className="display text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">AI release timeline</h1>
      <p className="mt-5 font-serif text-[1.25rem] leading-[1.6] text-body">
        {groups.length ? 'Model and product releases, newest first. Select a release to read its briefing.' : 'No releases available yet.'}
      </p>

      {groups.map(({ label, items }) => (
        <section key={label} className="mt-10">
          <h2 className="display border-b border-rule pb-3 text-2xl font-semibold text-ink">{label}</h2>
          <ul>
            {items.map(({ date, title, category, briefing }) => (
              <li key={briefing} className="break-words border-b border-rule/80 py-4">
                <time dateTime={date} className="whitespace-nowrap text-sm tabular-nums text-faint">{day.format(new Date(date))}</time>
                {' · '}
                <a className="font-medium text-ink hover:text-accent hover:underline"
                  href={briefingHref({ briefing, category, headline: title, date, url: briefing })}>
                  {title}
                </a>
                {' · '}
                <span className="text-sm text-faint">{category}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
