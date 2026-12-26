import Link from 'next/link';
import type { Metadata } from 'next';
import { getAllArticles, getAllCategories } from '@/lib/markdown';
import { searchArticles } from '@/lib/search';
import { searchUrl } from '@/lib/url';
import { absolute } from '@/lib/site';
import { Arrow } from '@/components/Marks';
import Page from '@/components/Page';
import SearchBar from '@/components/SearchBar';
import DigestList from '@/components/DigestList';
import Pagination from '@/components/Pagination';

type ParamValue = string | string[] | undefined;

interface PageProps {
  searchParams: Promise<{ q?: ParamValue; search?: ParamValue; topic?: ParamValue; sort?: ParamValue; page?: ParamValue }>;
}

const firstParam = (value: ParamValue): string => (Array.isArray(value) ? (value[0] ?? '') : (value ?? ''));

// Search results are for readers, not for the index: every query is a new URL with thin content.
export const metadata: Metadata = {
  title: 'Search the archive',
  robots: { index: false, follow: true },
  alternates: { canonical: absolute('/') },
};

export default async function SearchPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const q = (firstParam(query.q) || firstParam(query.search)).slice(0, 100);
  const topic = firstParam(query.topic);
  const sortParam = firstParam(query.sort);
  const sort = ['newest', 'quick', 'alphabetical'].includes(sortParam) ? sortParam : 'newest';
  const rawPage = parseInt(firstParam(query.page) || '1', 10);

  const topics = getAllCategories();
  let result = searchArticles({ q, category: topic, sort, page: Number.isInteger(rawPage) ? rawPage : 1, limit: 20 });
  // The HTML page keeps clamping to the last page; the API returns an empty page past the end instead.
  if (result.page > result.totalPages) result = searchArticles({ q, category: topic, sort, page: result.totalPages, limit: 20 });
  const activeTopic = topics.find((t) => t.slug === topic);
  const total = getAllArticles().length;
  const groupByDate = sort === 'newest' && !q;

  return (
    <Page
      title="Search the archive"
      lead={`${total.toLocaleString('en-US')} digests. Search covers every item title and each digest’s opening text.`}
      field={
        <div className="mt-8 max-w-[44rem]">
          <SearchBar q={q} topic={topic} sort={sort} topics={topics} />
        </div>
      }
    >
      <section aria-labelledby="results">
        <h2 id="results" className="mb-8 text-[1.3125rem] tracking-[-0.02em]" aria-live="polite">
          {result.totalCount === 0
            ? 'Nothing matches that search.'
            : `${result.totalCount.toLocaleString('en-US')} digest${result.totalCount === 1 ? '' : 's'}${activeTopic ? ` in ${activeTopic.name}` : ''}${q ? ` matching "${q}"` : ''}`}
          {result.totalPages > 1 ? `, page ${result.page} of ${result.totalPages}` : ''}
        </h2>

        {result.articles.length === 0 ? (
          <>
            <p>Try fewer words, or a tool or company name instead of a phrase.</p>
            <Link href="/" className="btn btn-dark btn-small mt-6">
              Browse the newest digests <Arrow />
            </Link>
          </>
        ) : (
          <DigestList articles={result.articles} groupByDate={groupByDate} showTopic={!activeTopic} />
        )}

        <Pagination page={result.page} totalPages={result.totalPages} href={(p) => searchUrl({ q, topic, sort, page: p })} />
      </section>
    </Page>
  );
}
