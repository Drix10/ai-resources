import Link from 'next/link';
import type { Metadata } from 'next';
import { cleanTitle, formatDate, getAllArticles, getAllCategories } from '@/lib/markdown';
import { getSignals } from '@/lib/signals';
import { absolute } from '@/lib/site';
import ArchiveView from '@/components/ArchiveView';
import { Arrow, StepEdge } from '@/components/Marks';
import SearchBar from '@/components/SearchBar';
import SignalPanel from '@/components/SignalPanel';

// Static and cached at the edge: the home page is the first page of the archive.
export const revalidate = false;

export const metadata: Metadata = {
  alternates: {
    canonical: absolute('/'),
    types: { 'application/rss+xml': absolute('/rss.xml') },
  },
};

export default function HomePage() {
  const all = getAllArticles();
  const topics = getAllCategories();
  const essays = all.filter((a) => a.category.toLowerCase() === 'personal');
  const signals = getSignals();
  const total = all.length.toLocaleString('en-US');

  return (
    <>
      <div className="wrap pt-10 sm:pt-16">
        <div className="mx-auto max-w-[56rem] text-center">
          <h1 className="text-[clamp(2.625rem,7vw,5.25rem)] leading-[0.98] tracking-[-0.045em]">What happened in AI, linked to its source</h1>
          <p className="mx-auto mt-6 max-w-[52ch] text-[1.0625rem] text-ink leading-[1.55] [text-wrap:balance] sm:text-[1.1875rem]">
            Short digests on AI, developer tools and security, collected every day. {total} so far across {topics.length} topics.
          </p>
          <div className="mx-auto mt-8 max-w-[44rem] text-left">
            <SearchBar entry />
          </div>
        </div>
        {signals && signals.rising.length > 0 && <SignalPanel file={signals} names={6} headlines={2} more />}
      </div>
      <StepEdge />

      <div className="band">
        <div className="wrap band-in">
          {essays.length > 0 && (
            <section aria-labelledby="essays" className="mb-20 sm:mb-24">
              <div className="split">
                <h2 id="essays" className="h2">
                  Founder notes, <span>written by hand.</span>
                </h2>
                <p>Building and selling a startup, and what it takes to make AI systems reliable.</p>
              </div>
              <ul className="cells mt-10 sm:grid-cols-2">
                {essays.map((e) => (
                  <li key={e.slug}>
                    <Link href={`/articles/${e.slug}`} prefetch={false} className="group flex h-full flex-col py-7 sm:px-7">
                      <span className="flex items-start justify-between gap-4 text-[1.5rem] font-medium leading-tight tracking-[-0.025em] text-ink">
                        {cleanTitle(e.title)}
                        <Arrow className="mt-2 text-faint group-hover:text-ice" />
                      </span>
                      <span className="label mt-auto pt-6 text-faint">
                        {formatDate(e.date)}, {e.readingTimeMinutes} min read
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <h2 id="results" className="h2 mb-10">
            {total} digests, <span>newest first.</span>
          </h2>
          <ArchiveView page={1} />
        </div>
      </div>
    </>
  );
}
