import type { Metadata } from 'next';
import Link from 'next/link';
import { briefingHref, getSignals, isStale, type RisingSignal } from '@/lib/signals';
import { absolute } from '@/lib/site';
import { formatDate } from '@/lib/markdown';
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

// Four weekly counts as bars, oldest first; the text beside them carries the numbers.
function WeekBars({ weeks }: { weeks: number[] }) {
  const max = Math.max(1, ...weeks);
  return (
    <span className="inline-flex h-5 items-end gap-[3px] align-middle" aria-hidden="true">
      {weeks.map((w, i) => (
        <span
          key={i}
          className={`w-[6px] rounded-[1px] ${i === weeks.length - 1 ? 'bg-ink' : 'bg-faint'}`}
          style={{ height: `${Math.max(2, Math.round((w / max) * 20))}px` }}
        />
      ))}
    </span>
  );
}

function SignalCard({ s }: { s: RisingSignal }) {
  return (
    <article className="mt-8 border-t border-rule pt-6">
      <h3 className="display text-[1.5rem] font-semibold leading-tight text-ink">
        <Link href={searchUrl({ q: s.name })} className="link">{s.name}</Link>
        {s.stage === 'new' && (
          <span className="ml-3 align-middle text-[0.75rem] font-semibold uppercase tracking-wide text-faint">new</span>
        )}
      </h3>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9375rem] text-faint">
        <WeekBars weeks={s.weeks} />
        <span>
          {s.stories} stories this week · usually {s.expected} · {s.accounts} accounts · weeks {s.weeks.join(' → ')}
        </span>
      </p>
      <ul className="mt-3 space-y-2">
        {s.samples.map((x, i) => (
          <li key={i} className="font-serif text-[1.0625rem] leading-[1.55] text-body">
            <span className="text-faint">{formatDate(x.date)} · </span>
            <Link href={briefingHref(x)} className="link">
              {x.headline}
            </Link>
            {x.url && (
              <>
                {' '}
                <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-[0.875rem] text-faint hover:text-ink">
                  post ↗
                </a>
              </>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function SignalsPage() {
  const file = getSignals();

  return (
    <div>
      <header className="max-w-[44rem]">
        <h1 className="display text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">Signals</h1>
        <p className="mt-5 max-w-[54ch] font-serif text-[1.25rem] leading-[1.6] text-body">
          What is accelerating in AI: the names covered well above their usual level this week, counted from the
          briefing archive and updated every day. Counts, not predictions, and nothing here is written by a model.
        </p>
        {file && (
          <p className="mt-2 text-[0.9375rem] text-faint">
            Week to {formatDate(file.asOf)} · {file.stories.toLocaleString('en-US')} stories
            {isStale(file.asOf) && ' · no newer briefings since then, so these are that week’s signals'}
          </p>
        )}
      </header>

      {!file ? (
        <p className="mt-12 max-w-[54ch] font-serif text-[1.1875rem] leading-[1.6] text-body">
          The first signals appear after the next daily build.
        </p>
      ) : (
        <>
          <section className="mt-12">
            <h2 className="display text-[1.125rem] font-semibold uppercase tracking-wide text-ink">Rising</h2>
            {file.rising.length ? (
              file.rising.map((s) => <SignalCard key={s.name} s={s} />)
            ) : (
              <p className="mt-4 max-w-[54ch] font-serif text-[1.0625rem] leading-[1.6] text-body">
                Nothing is covered well above its usual level this week.
              </p>
            )}
          </section>

          {file.mostCovered.length > 0 && (
            <section className="mt-12 border-t border-rule pt-8">
              <h2 className="display text-[1.125rem] font-semibold uppercase tracking-wide text-ink">Most covered this week</h2>
              <ul className="mt-4 max-w-[40rem] divide-y divide-rule">
                {file.mostCovered.map((m) => (
                  <li key={m.name} className="flex items-center justify-between gap-4 py-2 text-[1rem] text-body">
                    <Link href={searchUrl({ q: m.name })} className="link font-medium text-ink">{m.name}</Link>
                    <span className="flex items-center gap-3 text-[0.9375rem] text-faint">
                      <WeekBars weeks={m.weeks} />
                      {m.stories} stories
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <section className="mt-12 border-t border-rule pt-8">
        <h2 className="display text-[1.125rem] font-semibold uppercase tracking-wide text-ink">Method</h2>
        <ul className="mt-3 max-w-[54ch] list-disc space-y-2 pl-5 font-serif text-[1.0625rem] leading-[1.6] text-body">
          <li>A story is one source post: the same post briefed in several categories counts once.</li>
          <li>A name is a capitalised or versioned word in a headline (DeepMind, GPT-6.2), shown as the fullest name it appears in.</li>
          <li>
            Rising: at least twice the stories its usual share predicts (the higher of the eight weeks before and all earlier
            history), more than in any of the last three weeks, from two or more accounts on two or more days. New: barely seen
            before. A lone ordinary word that headlines also write in lower case needs six stories.
          </li>
          <li>Shares, not raw counts, so a quiet week with fewer runs does not read as a fall.</li>
          <li>
            The same data as JSON: <a href="/api/signals" className="link">/api/signals</a>, and each week&rsquo;s own
            page, the last 12 weeks: <a href="/weekly" className="link">/weekly</a>.
          </li>
        </ul>
      </section>
    </div>
  );
}
