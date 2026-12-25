import type { Metadata } from 'next';
import Link from 'next/link';
import Page from '@/components/Page';
import { absolute } from '@/lib/site';
import { getTopics } from '@/lib/topics';

export const metadata: Metadata = {
  title: 'Companies, models and tools',
  description: 'Browse AI companies, models and tools by topic and find the latest briefings about each one.',
  alternates: { canonical: absolute('/topics') },
};

export const revalidate = false;

export default function TopicsIndexPage() {
  const topics = getTopics()?.topics ?? [];

  return (
    <Page
      title="Companies and models"
      lead={
        <>
          Every briefing about one company, model or tool, in one place. For launches only, see the{' '}
          <Link className="link" href="/timeline">
            release timeline
          </Link>
          .
        </>
      }
    >
      {topics.length === 0 ? (
        <p>No topics available yet.</p>
      ) : (
        <ul className="cells sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.slug}>
              <Link href={`/topics/${topic.slug}`} className="group flex h-full flex-col py-7 sm:px-7">
                <h2 className="text-[1.5rem] leading-tight tracking-[-0.025em] transition-colors group-hover:text-ice">{topic.name}</h2>
                <p className="mt-2.5 text-[0.96875rem] text-faint">{topic.about}</p>
                <p className="label mt-auto flex flex-wrap gap-x-5 gap-y-1.5 pt-6 text-faint">
                  <span className="text-ice">
                    {topic.count.toLocaleString('en-US')} {topic.count === 1 ? 'briefing' : 'briefings'}
                  </span>
                  {topic.newest && (
                    <span>
                      Latest <time dateTime={topic.newest}>{topic.newest}</time>
                    </span>
                  )}
                </p>
              </Link>
            </li>
          ))}
          {/* Fills the last row, so the grid has no empty slot at any width. */}
          <li className="sm:last:[&:nth-child(odd)]:col-span-2 lg:last:[&:nth-child(3n)]:col-span-1 lg:last:[&:nth-child(3n+1)]:col-span-3 lg:last:[&:nth-child(3n+2)]:col-span-2">
            <Link href="/categories" className="group flex h-full flex-col py-7 sm:px-7">
              <h2 className="text-[1.5rem] leading-tight tracking-[-0.025em] transition-colors group-hover:text-ice">Something else</h2>
              <p className="mt-2.5 text-[0.96875rem] text-faint">Browse all the topics the digests are sorted into.</p>
            </Link>
          </li>
        </ul>
      )}
    </Page>
  );
}
