import type { Metadata } from 'next';
import BriefingList from '@/components/BriefingList';
import Page from '@/components/Page';
import { briefingHref } from '@/lib/signals';
import { SITE_URL, PERSON_ID, absolute } from '@/lib/site';
import { groupByMonth } from '@/lib/timeline';
import { getTopics } from '@/lib/topics';
import { jsonLd } from '@/lib/url';

export const metadata: Metadata = {
  title: 'AI release timeline',
  description: 'Follow model and product releases by month, with links to the original briefings.',
  alternates: {
    canonical: absolute('/timeline'),
    types: { 'application/rss+xml': absolute('/timeline/feed.xml') },
  },
};

export const revalidate = false;

// A release links to its own briefing page when the blog has it, and to GitHub when it does not.
const itemUrl = (item: { date: string; title: string; category: string; briefing: string }) => {
  const href = briefingHref({ briefing: item.briefing, category: item.category, headline: item.title, date: item.date, url: item.briefing });
  return href.startsWith('/') ? absolute(href) : href;
};

export default function TimelinePage() {
  const releases = getTopics()?.timeline ?? [];
  const groups = groupByMonth(releases);
  const url = absolute('/timeline');
  const newest = [...releases]
    .filter((release) => release.date && !Number.isNaN(Date.parse(release.date)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 20);
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name: 'AI release timeline',
    url,
    inLanguage: 'en',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@type': 'Thing', name: 'AI model and product releases' },
    author: { '@id': PERSON_ID },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: newest.length,
      itemListElement: newest.map((release, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: itemUrl(release),
        name: release.title.replace(/^[^\p{L}\p{N}]+/u, ''),
      })),
    },
  };

  return (
    <Page
      title="AI release timeline"
      lead={
        groups.length ? (
          <>
            Model and product releases, newest first. Pick one to read its briefing, or follow them all by{' '}
            <a href="/timeline/feed.xml" className="link">
              RSS
            </a>
            .
          </>
        ) : (
          'No releases available yet.'
        )
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageSchema) }} />
      {groups.map(({ label, items }) => (
        <section key={label} className="mt-16 grid gap-x-14 gap-y-5 first-of-type:mt-0 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <div>
            <h2 className="text-[1.5rem] leading-tight tracking-[-0.025em] lg:sticky lg:top-28">{label}</h2>
          </div>
          <BriefingList items={items} />
        </section>
      ))}
    </Page>
  );
}
