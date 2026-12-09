import type { Metadata } from 'next';
import { getMovements, type Movement } from '@/lib/movements';
import { absolute } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Signals: what is accelerating in AI',
  description:
    'Computed weekly from thousands of dated AI briefings: the topics whose coverage climbs three weeks running, each linked to its sources. Trajectories, not predictions.',
  alternates: {
    canonical: absolute('/signals'),
  },
};

export const revalidate = false;

function MovementCard({ m }: { m: Movement }) {
  return (
    <article className="mt-8 border-t border-rule pt-6">
      <h2 className="display text-[1.5rem] font-semibold leading-tight text-ink">{m.title}</h2>
      <p className="mt-1 text-[0.9375rem] text-faint">
        {m.category} · {m.briefings} briefings over {m.days} days · latest {m.latest} · weeks [{m.ladder.join(', ')}]
      </p>
      <ul className="mt-3 space-y-2">
        {m.samples.map((s, i) => (
          <li key={i} className="font-serif text-[1.0625rem] leading-[1.55] text-body">
            <span className="text-faint">{s.date} · </span>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
                {s.headline}
              </a>
            ) : (
              s.headline
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function SignalsPage() {
  const file = getMovements();
  const rising = (file?.movements || []).filter((m) => m.stage === 'rising');
  const watch = (file?.movements || []).filter((m) => m.stage !== 'rising');

  return (
    <div>
      <header className="max-w-[44rem]">
        <h1 className="display text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">Signals</h1>
        <p className="mt-5 max-w-[54ch] font-serif text-[1.25rem] leading-[1.6] text-body">
          What is accelerating in AI — computed weekly from the briefing archive, not written by a model. A movement is
          3+ briefings from 2+ sources whose weekly counts climb three weeks running.
        </p>
        {file && (
          <p className="mt-2 text-[0.9375rem] text-faint">
            Computed {file.builtOn} from the archive. Trajectories, not predictions.
          </p>
        )}
      </header>

      {!file || (!rising.length && !watch.length) ? (
        <p className="mt-12 max-w-[54ch] font-serif text-[1.1875rem] leading-[1.6] text-body">
          No movement is accelerating right now. The baseline keeps accruing with every run; check back after the next
          refreshes.
        </p>
      ) : (
        <>
          {rising.length > 0 && (
            <section className="mt-12">
              <h2 className="display text-[1.125rem] font-semibold uppercase tracking-wide text-ink">Rising</h2>
              {rising.map((m) => (
                <MovementCard key={m.key} m={m} />
              ))}
            </section>
          )}
          {watch.length > 0 && (
            <section className="mt-12">
              <h2 className="display text-[1.125rem] font-semibold uppercase tracking-wide text-ink">
                Watch <span className="font-normal normal-case text-faint">— one hot week, needs a second to confirm</span>
              </h2>
              {watch.map((m) => (
                <MovementCard key={m.key} m={m} />
              ))}
            </section>
          )}
        </>
      )}

      <section className="mt-12 border-t border-rule pt-8">
        <h2 className="display text-[1.125rem] font-semibold uppercase tracking-wide text-ink">Method</h2>
        <ul className="mt-3 max-w-[54ch] list-disc space-y-2 pl-5 font-serif text-[1.0625rem] leading-[1.6] text-body">
          <li>One briefing = one vote. VALUE scores and engagement are publish filters, never weights.</li>
          <li>Clusters share a rare subject pair; generic frames (launches, raises, star milestones) can never form one.</li>
          <li>Rising means three consecutive weeks, each hotter, spread over 5+ days. A 0→N explosion caps at watch.</li>
          <li>Scores are computed from counts only. Nothing here is written by a model and nothing is a forecast.</li>
        </ul>
      </section>
    </div>
  );
}
