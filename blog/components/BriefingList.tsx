import { briefingHref } from '@/lib/signals';
import type { TopicItem } from '@/lib/topics';

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const showDate = (iso: string) => (Number.isNaN(Date.parse(iso)) ? iso : day.format(new Date(iso)));

// Single briefings, one a row: the timeline and the topic pages. Each links to its own page when the blog
// has it, and to GitHub when it does not.
export default function BriefingList({ items }: { items: TopicItem[] }) {
  return (
    <ul className="border-t">
      {items.map(({ date, title, category, briefing }) => (
        <li key={briefing} className="grid gap-x-8 gap-y-1 border-b py-3.5 sm:grid-cols-[6.5rem_minmax(0,1fr)] lg:grid-cols-[6.5rem_minmax(0,1fr)_15rem]">
          {date ? (
            <time dateTime={date} className="label pt-[0.45rem] text-faint">
              {showDate(date)}
            </time>
          ) : (
            <span />
          )}
          <a className="break-words text-ink transition-colors hover:text-ice" href={briefingHref({ briefing, category, headline: title, date, url: briefing })}>
            {title}
          </a>
          <span className="text-[0.875rem] text-faint sm:col-start-2 lg:col-start-auto lg:pt-0.5 lg:text-right">{category}</span>
        </li>
      ))}
    </ul>
  );
}
