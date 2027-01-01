import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllCategories } from '@/lib/markdown';
import { SITE_URL, absolute, topicHref } from '@/lib/site';
import { jsonLd } from '@/lib/url';
import TopicView, { topicArticles, topicPageCount } from '@/components/TopicView';

export const revalidate = false;
export const dynamicParams = false;

// Pages 2.. of every topic that has them.
export function generateStaticParams() {
  return getAllCategories().flatMap((c) =>
    Array.from({ length: topicPageCount(c.slug) - 1 }, (_, i) => ({ category: c.slug, n: String(i + 2) })),
  );
}

const parse = (slug: string, raw: string) => {
  const n = Number(raw);
  const items = topicArticles(slug);
  return items.length > 0 && Number.isInteger(n) && n >= 2 && n <= topicPageCount(slug) ? { n, name: items[0].category } : null;
};

export async function generateMetadata({ params }: { params: Promise<{ category: string; n: string }> }): Promise<Metadata> {
  const { category, n } = await params;
  const page = parse(category, n);
  if (!page) return { title: 'Not found', robots: { index: false } };
  return {
    title: `${page.name}: sourced digests, page ${page.n}`,
    description: `Page ${page.n} of the ${page.name} digests: short, sourced summaries by Drishtant Ghosh (Drix10), newest first.`,
    alternates: { canonical: absolute(topicHref(category, page.n)), types: { 'application/rss+xml': absolute(`${topicHref(category)}/feed.xml`) } },
  };
}

export default async function TopicPageN({ params }: { params: Promise<{ category: string; n: string }> }) {
  const { category, n } = await params;
  const page = parse(category, n);
  if (!page) notFound();
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Topics', item: absolute('/categories') },
      { '@type': 'ListItem', position: 3, name: page.name, item: absolute(topicHref(category)) },
      { '@type': 'ListItem', position: 4, name: `Page ${page.n}`, item: absolute(topicHref(category, page.n)) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <TopicView slug={category} page={page.n} />
    </>
  );
}
