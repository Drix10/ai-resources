import type { Metadata } from 'next';
import Link from 'next/link';
import Page from '@/components/Page';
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

const row = 'flex items-baseline justify-between gap-4 border-b py-2.5';
const name = 'text-ink transition-colors hover:text-ice';
const count = 'shrink-0 text-[0.875rem] tabular-nums text-faint';

export default function WeeklyPage() {
  const weeks = getWeeks();

  return (
    <Page
      above={<Link href="/signals">Signals</Link>}
      title="Weekly signals"
      lead={
        <>
          What rose and what was covered most in each of the last 12 weeks, counted from the briefing archive. Follow it by{' '}
          <a href="/weekly/feed.xml" className="link">RSS</a>.
        </>
      }
    >
      {!weeks.length && <p>No history yet.</p>}
      {weeks.map((week) => (
        <section
          key={week.asOf}
          id={`week-${week.asOf}`}
          className="grid gap-x-14 gap-y-6 border-t border-edge py-10 first:border-t-0 first:pt-0 lg:grid-cols-[15rem_minmax(0,1fr)]"
        >
          <div>
            <div className="lg:sticky lg:top-28">
              <h2 className="text-[1.5rem] leading-tight tracking-[-0.025em]">Week to {formatDate(week.asOf)}</h2>
              <p className="label mt-3 text-faint">{storyCount(week.stories)} counted</p>
            </div>
          </div>
          <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            <div>
              <h3 className="label border-b pb-3 text-ice">Rising</h3>
              {!week.rising.length && <p className="py-2.5 text-faint">Nothing well above its usual level.</p>}
              <ul>
                {week.rising.map((item) => (
                  <li key={item.name} className={row}>
                    <span>
                      <Link className={name} href={searchUrl({ q: item.name })}>{item.name}</Link>
                      {item.stage === 'new' && <span className="label ml-2.5 border border-edge px-1.5 py-1 !text-[0.625rem] text-ice">new</span>}
                    </span>
                    <span className={count}>{storyCount(item.stories)} · {item.expected} expected</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="label border-b pb-3 text-ice">Most covered</h3>
              <ul>
                {week.mostCovered.map((item) => (
                  <li key={item.name} className={row}>
                    <Link className={name} href={searchUrl({ q: item.name })}>{item.name}</Link>
                    <span className={count}>{storyCount(item.stories)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}
    </Page>
  );
}
