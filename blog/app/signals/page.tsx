import type { Metadata } from 'next';
import Link from 'next/link';
import Page from '@/components/Page';
import SignalPanel from '@/components/SignalPanel';
import { getSignals, isStale } from '@/lib/signals';
import { absolute } from '@/lib/site';
import { searchUrl } from '@/lib/url';

export const metadata: Metadata = {
  title: 'Signals: what is accelerating in AI',
  description:
    'The names covered well above their usual level this week, counted from thousands of dated AI briefings, each with its sources. Updated every day; counts, not predictions.',
  alternates: {
    canonical: absolute('/signals'),
  },
};

// Rebuilt at most once a day. isStale() reads the clock, so with a page built once and never revalidated the
// "no newer briefings since then" note could only ever change on a deploy, while /api/signals works it out per
// request and says stale: true. A daily rebuild keeps the page and the API agreeing without shipping the file data
// to the browser.
export const revalidate = 86400;

// Four weekly counts as bars, oldest first; the text beside them carries the number.
function WeekBars({ weeks }: { weeks: number[] }) {
  const max = Math.max(1, ...weeks);
  return (
    <span className="inline-flex h-5 items-end gap-[3px]" aria-hidden="true">
      {weeks.map((w, i) => (
        <span
          key={i}
          className={`w-1.5 ${i === weeks.length - 1 ? 'bg-accent' : 'bg-faint/50'}`}
          style={{ height: `${Math.max(2, Math.round((w / max) * 20))}px` }}
        />
      ))}
    </span>
  );
}

export default function SignalsPage() {
  const file = getSignals();

  return (
    <Page
      title="Signals"
      lead={
        <>
          The names covered well above their usual level this week, counted from the briefing archive every day. Counts, not predictions, and nothing here is written by a model.
          {!file && ' The first signals appear after the next daily build.'}
          {file && !file.rising.length && ' Nothing is covered well above its usual level this week.'}
          {file && isStale(file.asOf) && ' There are no newer briefings since then, so these are that week’s signals.'}
        </>
      }
      field={
        file &&
        file.rising.length + file.mostCovered.length > 0 && (
          <SignalPanel file={file} names={file.rising.length} headlines={5}>
            <h2 className="label mt-10 border-b pb-3 text-ice lg:mt-6">Most covered, rising or not</h2>
            <ul>
              {file.mostCovered.map((m) => (
                <li key={m.name} className="flex items-center gap-5 border-b py-2.5">
                  <Link href={searchUrl({ q: m.name })} className="text-[1.0625rem] text-ink transition-colors hover:text-ice">
                    {m.name}
                  </Link>
                  <span className="ml-auto">
                    <WeekBars weeks={m.weeks} />
                  </span>
                  <span className="label w-[5.5rem] shrink-0 text-right text-faint">{m.stories} stories</span>
                </li>
              ))}
            </ul>
          </SignalPanel>
        )
      }
    >
      <section aria-labelledby="method" className="grid gap-x-14 gap-y-6 lg:grid-cols-[0.55fr_1.45fr]">
        <div>
          <h2 id="method" className="h2">
            Method
          </h2>
          <p className="mt-5 max-w-[34ch]">
            See each of the last 12 weeks on the{' '}
            <Link href="/weekly" className="link">
              weekly page
            </Link>
            , or get this data{' '}
            <a href="/api/signals" className="link">
              as JSON
            </a>
            .
          </p>
        </div>
        <dl className="border-t [&>div]:grid [&>div]:gap-x-8 [&>div]:gap-y-1 [&>div]:border-b [&>div]:py-5 sm:[&>div]:grid-cols-[8rem_1fr] [&_dt]:font-medium [&_dt]:text-ink">
          <div>
            <dt>Story</dt>
            <dd>One source post. The same post briefed in several categories counts once.</dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>A capitalised or versioned word in a headline, such as DeepMind or GPT-6.2, shown as the fullest name it appears in.</dd>
          </div>
          <div>
            <dt>Rising</dt>
            <dd>
              At least twice the stories its usual share predicts, taking the higher of the eight weeks before and all earlier history. It also needs more than in any of the last three weeks, from two or more accounts on two or more days. A lone ordinary word that headlines also write in lower case needs six stories.
            </dd>
          </div>
          <div>
            <dt>New</dt>
            <dd>Rising, and barely seen before.</dd>
          </div>
          <div>
            <dt>Usual level</dt>
            <dd>A share, not a raw count, so a quiet week with fewer runs does not read as a fall.</dd>
          </div>
        </dl>
      </section>
    </Page>
  );
}
