import Link from 'next/link';
import { getAllArticles, getAllCategories, type ArticleSummary } from '@/lib/markdown';
import { PAGE_SIZE, topicHref } from '@/lib/site';
import DigestList from './DigestList';
import Page from './Page';
import Pagination from './Pagination';
import TopicRail from './TopicRail';

export const topicArticles = (slug: string): ArticleSummary[] => getAllArticles().filter((a) => a.categorySlug === slug);
export const topicPageCount = (slug: string) => Math.max(1, Math.ceil(topicArticles(slug).length / PAGE_SIZE));

// One page of a topic hub. Page 1 is /categories/<slug>; later pages are /categories/<slug>/page/<n>.
export default function TopicView({ slug, page }: { slug: string; page: number }) {
  const all = topicArticles(slug);
  const name = all[0].category;
  const pages = topicPageCount(slug);
  const isFolder = !['personal', 'linkedin insights'].includes(name.toLowerCase());
  const githubFolder = `https://github.com/Drix10/ai-resources/tree/main/${encodeURIComponent(name)}`;

  return (
    <Page
      above={<Link href="/categories">Topics</Link>}
      title={name}
      lead={
        <>
          {all.length} digest{all.length === 1 ? '' : 's'}, newest first{pages > 1 ? `, page ${page} of ${pages}` : ''}.{' '}
          {isFolder && (
            <>
              Also as{' '}
              <a href={githubFolder} target="_blank" rel="noopener noreferrer" className="link">
                Markdown files on GitHub
              </a>{' '}
              and{' '}
            </>
          )}
          {isFolder ? 'by' : 'Follow it by'}{' '}
          <a href={`${topicHref(slug)}/feed.xml`} className="link">
            RSS
          </a>
          .
        </>
      }
    >
      <div className="grid gap-x-14 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <TopicRail topics={getAllCategories()} total={getAllArticles().length} active={slug} />
        <section aria-label={`Digests in ${name}`}>
          <DigestList articles={all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} showTopic={false} />
          <Pagination page={page} totalPages={pages} href={(p) => topicHref(slug, p)} />
        </section>
      </div>
    </Page>
  );
}
