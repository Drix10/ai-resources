import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllCategories } from '@/lib/markdown';
import { absolute, topicHref } from '@/lib/site';
import { Arrow } from '@/components/Marks';
import Page from '@/components/Page';

export const metadata: Metadata = {
  title: 'Topics',
  description: 'Every topic in the Drix10 blog: AI tools, models, companies, security, founder notes and more, by Drishtant Ghosh.',
  alternates: {
    canonical: absolute('/categories'),
  },
};

export const revalidate = false;

export default function CategoriesIndexPage() {
  const categories = getAllCategories();
  const founder = categories.find((c) => c.slug === 'personal');
  const rest = [...categories].filter((c) => c.slug !== 'personal').sort((a, b) => a.name.localeCompare(b.name));
  const total = categories.reduce((n, c) => n + c.count, 0);

  return (
    <Page
      title="Topics"
      lead={
        <>
          {total.toLocaleString()} digests sorted into {categories.length} topics. Looking for one name? Browse by{' '}
          <Link href="/topics" className="link">
            company, model or tool
          </Link>
          .
        </>
      }
    >
      <h2 className="sr-only">All topics, A to Z</h2>
      <ul className="columns-1 gap-14 sm:columns-2 lg:columns-3">
        {rest.map((c) => (
          <li key={c.slug} className="break-inside-avoid border-b">
            <Link href={topicHref(c.slug)} className="group flex items-baseline justify-between gap-4 py-3">
              <span className="text-ink transition-colors group-hover:text-ice">{c.name}</span>
              <span className="label text-faint">{c.count}</span>
            </Link>
          </li>
        ))}
      </ul>

      {founder && (
        <ul className="cells mt-16">
          <li>
            <Link href={topicHref(founder.slug)} className="group flex items-center justify-between gap-8 py-8 sm:px-7">
              <span>
                <span className="block text-[1.5rem] font-medium leading-tight tracking-[-0.025em] text-ink">{founder.name}: essays by the author</span>
                <span className="mt-2 block max-w-[64ch] text-faint">Building and selling a startup, and what it takes to make AI systems reliable. Written by hand, not collected.</span>
              </span>
              <Arrow className="text-faint group-hover:text-ice" />
            </Link>
          </li>
        </ul>
      )}
    </Page>
  );
}
