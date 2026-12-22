import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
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

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const topic = findTopic(params.slug);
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

export default function TopicPage({ params }: { params: { slug: string } }) {
  const topic = findTopic(params.slug);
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
    <div className="max-w-[54rem]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(hubSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <p className="text-sm text-faint">
        <Link href="/topics" className="hover:text-accent hover:underline">All topics</Link>
        {' · '}
        <Link href="/timeline" className="hover:text-accent hover:underline">Release timeline</Link>
        {' · '}
        <a href={`/topics/${topic.slug}/feed.xml`} className="hover:text-accent hover:underline">RSS</a>
      </p>
      <h1 className="display mt-4 text-[clamp(2.4rem,7vw,4.5rem)] font-bold leading-[1.02] text-ink">{topic.name}</h1>
      <p className="mt-5 font-serif text-[1.25rem] leading-[1.6] text-body">
        {topic.about} {topicSummary(topic.items.length, topic.count)}
      </p>

      <ul className="mt-10 border-t border-rule">
        {topic.items.map(({ date, title, category, briefing }) => (
          <li key={briefing} className="break-words border-b border-rule/80 py-4">
            {date ? <time dateTime={date} className="whitespace-nowrap text-sm tabular-nums text-faint">{date}</time> : null}
            {date ? ' · ' : null}
            <Link className="font-medium text-ink hover:text-accent hover:underline" href={briefingHref({ briefing, category, headline: title, date, url: briefing })}>
              {title}
            </Link>
            {' · '}
            <span className="text-sm text-faint">{category}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
