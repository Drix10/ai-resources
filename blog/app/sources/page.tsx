import type { Metadata } from 'next';
import { absolute } from '@/lib/site';
import { getSourceIndex, topSources } from '@/lib/sources';

export const metadata: Metadata = {
  title: 'Sources',
  description: 'The accounts behind the briefings in this archive, with how many briefings cite each one and when it was last cited.',
  alternates: { canonical: absolute('/sources') },
};

export const revalidate = false;

const SOURCES_SHOWN = 100;

export default function SourcesPage() {
  const sources = topSources(getSourceIndex(), SOURCES_SHOWN);

  return (
    <div>
      <header className="max-w-[44rem]">
        <h1 className="display text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">Sources</h1>
        <p className="mt-5 max-w-[54ch] font-serif text-[1.25rem] leading-[1.6] text-body">
          The accounts this archive draws from, most cited first. A source is counted once per briefing that cites a
          post from it, so the number says how often that account appeared, not how much it posts.
        </p>
      </header>

      {sources.length === 0 ? (
        <p className="mt-8 text-body">No sources yet.</p>
      ) : (
        <ul className="mt-10 border-t border-rule">
          {sources.map((source) => (
            <li key={source.handle} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-rule py-3">
              <a
                href={`https://x.com/${source.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link font-medium text-ink"
              >
                @{source.handle}
              </a>
              <span className="text-sm tabular-nums text-faint">
                {source.count.toLocaleString('en-US')} {source.count === 1 ? 'briefing' : 'briefings'}
                {source.newestDate && <> · newest <time dateTime={source.newestDate}>{source.newestDate}</time></>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
