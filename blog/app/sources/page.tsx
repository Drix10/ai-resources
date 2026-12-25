import type { Metadata } from 'next';
import Page from '@/components/Page';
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
    <Page
      title="Sources"
      lead="The accounts this archive draws from, most cited first. A source counts once per briefing that cites a post from it, so the number says how often that account appeared, not how much it posts."
    >
      {sources.length === 0 ? (
        <p>No sources yet.</p>
      ) : (
        <ul className="columns-1 gap-14 sm:columns-2">
          {sources.map((source) => (
            <li key={source.handle} className="flex break-inside-avoid items-baseline justify-between gap-6 border-b py-3">
              <a
                href={`https://x.com/${source.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 truncate text-ink transition-colors hover:text-ice"
              >
                @{source.handle}
              </a>
              <span className="shrink-0 text-[0.875rem] tabular-nums text-faint">
                {source.count.toLocaleString('en-US')} {source.count === 1 ? 'briefing' : 'briefings'}
                {source.newestDate && <>, last <time dateTime={source.newestDate}>{source.newestDate}</time></>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
