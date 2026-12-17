import type { Metadata } from 'next';
import Link from 'next/link';
import { absolute } from '@/lib/site';
import { getTopics } from '@/lib/topics';

export const metadata: Metadata = {
  title: 'Topics',
  description: 'Browse AI companies, models and tools by topic and find the latest briefings about each one.',
  alternates: { canonical: absolute('/topics') },
};

export const revalidate = false;

export default function TopicsIndexPage() {
  const topics = getTopics()?.topics ?? [];

  return (
    <div>
      <header className="max-w-[44rem]">
        <h1 className="display text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">Topics</h1>
        <p className="mt-5 max-w-[54ch] font-serif text-[1.25rem] leading-[1.6] text-body">
          Explore briefings by company, model or tool, or browse the{' '}
          <Link className="text-accent underline" href="/timeline">release timeline</Link>.
        </p>
      </header>

      {topics.length === 0 ? (
        <p className="mt-8 text-body">No topics available yet.</p>
      ) : (
        <ul className="mt-10 grid gap-x-12 border-t border-rule sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <li key={topic.slug} className="border-b border-rule">
              <Link href={`/topics/${topic.slug}`} className="group block py-6">
                <h2 className="display text-2xl font-semibold text-ink transition-colors group-hover:text-accent">
                  {topic.name}
                </h2>
                <p className="mt-2 font-serif text-lg text-body">{topic.about}</p>
                <p className="mt-3 text-sm tabular-nums text-faint">
                  {topic.count.toLocaleString('en-US')} {topic.count === 1 ? 'briefing' : 'briefings'}
                  {topic.newest && <> · Latest <time dateTime={topic.newest}>{topic.newest}</time></>}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
