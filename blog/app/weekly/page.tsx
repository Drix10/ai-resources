import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate } from '@/lib/markdown';
import { absolute } from '@/lib/site';
import { searchUrl } from '@/lib/url';
import { getWeeks } from '@/lib/weekly';

export const metadata: Metadata = {
  title: 'Weekly signals',
  description: 'See which names gained attention and which drew the most coverage in each week of AI briefings.',
  alternates: { canonical: absolute('/weekly'), types: { 'application/rss+xml': absolute('/weekly/feed.xml') } },
};

export const revalidate = false;

function storyCount(count: number) {
  return `${count.toLocaleString('en-US')} ${count === 1 ? 'story' : 'stories'}`;
}

export default function WeeklyPage() {
  const weeks = getWeeks();

  return (
    <div>
      <header className="max-w-[44rem]">
        <h1 className="display text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">Weekly signals</h1>
        <p className="mt-5 max-w-[54ch] font-serif text-[1.25rem] leading-[1.6] text-body">
          These are counts from the briefing archive. No model generates the weekly summaries.
        </p>
        <p className="mt-4 text-sm text-faint">
          <a href="/weekly/feed.xml" className="hover:text-accent hover:underline">RSS</a>
        </p>
      </header>

      {!weeks.length && <p className="mt-10 text-body">No history yet.</p>}
      {weeks.map((week) => (
        <section key={week.asOf} id={`week-${week.asOf}`} className="mt-12 scroll-mt-20 border-t border-rule pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="display text-[1.75rem] font-semibold text-ink">Week to {formatDate(week.asOf)}</h2>
            <p className="tabular-nums text-faint">{storyCount(week.stories)} counted</p>
          </div>
          <div className="mt-5 grid gap-x-12 gap-y-6 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-ink">Rising</h3>
              <ul>
                {week.rising.map((item) => (
                  <li key={item.name} className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-rule/80 py-2">
                    <span>
                      <Link className="link" href={searchUrl({ q: item.name })}>{item.name}</Link>
                      {item.stage === 'new' && (
                        <span className="ml-2 rounded border border-rule px-1.5 text-xs font-semibold uppercase text-accent">new</span>
                      )}
                    </span>
                    <span className="text-sm tabular-nums text-faint">{storyCount(item.stories)} · {item.expected} expected</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-ink">Most covered</h3>
              <ul>
                {week.mostCovered.map((item) => (
                  <li key={item.name} className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-rule/80 py-2">
                    <Link className="link" href={searchUrl({ q: item.name })}>{item.name}</Link>
                    <span className="text-sm tabular-nums text-faint">{storyCount(item.stories)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
