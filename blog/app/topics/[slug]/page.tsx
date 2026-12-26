import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BriefingList from '@/components/BriefingList';
import Page from '@/components/Page';
import { briefingHref } from '@/lib/signals';
import { SITE_URL, PERSON_ID, absolute } from '@/lib/site';
import { getTopics, topicSummary } from '@/lib/topics';
import { jsonLd } from '@/lib/url';

export const dynamicParams = false;
export const revalidate = false;

const findTopic = (slug: string) => getTopics()?.topics.find((t) => t.slug === slug) ?? null;

export function generateStaticParams() {
  return (getTopics()?.topics ?? []).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const topic = findTopic(slug);
  if (!topic) return { title: 'Topic not found', robots: { index: false } };
  const url = absolute(`/topics/${topic.slug}`);
  return {
    title: `${topic.name}: briefings`,
    description: `${topic.about} ${topicSummary(topic.items.length, topic.count)}`,
    alternates: { canonical: url, types: { 'application/rss+xml': `${url}/feed.xml` } },
  };
}

// A briefing links to its own page when the blog has it, and to GitHub when it does not.
const itemUrl = (item: { date: string; title: string; category: string; briefing: string }) => {
  const href = briefingHref({ briefing: item.briefing, category: item.category, headline: item.title, date: item.date, url: item.briefing });
  return href.startsWith('/') ? absolute(href) : href;
};

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = findTopic(slug);
  if (!topic) notFound();

  const url = absolute(`/topics/${topic.slug}`);
  const hubSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name: `${topic.name}: briefings`,
    url,
    inLanguage: 'en',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@type': 'Thing', name: topic.name },
    description: `${topic.about} ${topicSummary(topic.items.length, topic.count)}`,
    author: { '@id': PERSON_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: topic.items.length,
      itemListElement: topic.items.slice(0, 20).map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: itemUrl(item),
        name: item.title.replace(/^[^\p{L}\p{N}]+/u, ''),
      })),
    },
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Topics', item: absolute('/topics') },
      { '@type': 'ListItem', position: 3, name: topic.name, item: url },
    ],
  };

  return (
    <Page
      above={<Link href="/topics">Companies and models</Link>}
      title={topic.name}
      lead={
        <>
          {topic.about} {topicSummary(topic.items.length, topic.count)} Follow it by{' '}
          <a href={`/topics/${topic.slug}/feed.xml`} className="link">
            RSS
          </a>
          .
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(hubSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <BriefingList items={topic.items} />
    </Page>
  );
}
