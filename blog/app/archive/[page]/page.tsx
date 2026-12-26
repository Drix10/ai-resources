import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArchiveView, { archivePageCount } from '@/components/ArchiveView';
import Page from '@/components/Page';
import SearchBar from '@/components/SearchBar';
import { absolute } from '@/lib/site';

export const revalidate = false;
export const dynamicParams = false;

// Pages 2..N of the newest-first archive; page 1 is the home page.
export function generateStaticParams() {
  return Array.from({ length: archivePageCount() - 1 }, (_, i) => ({ page: String(i + 2) }));
}

const parse = (raw: string) => {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 2 && n <= archivePageCount() ? n : null;
};

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  const n = parse(page);
  if (!n) return { title: 'Not found' };
  return {
    title: `All digests, page ${n}`,
    description: `Page ${n} of the Drix10 blog archive: short, sourced digests on AI, developer tools and security, newest first.`,
    alternates: {
      canonical: absolute(`/archive/${n}`),
      types: { 'application/rss+xml': absolute('/rss.xml') },
    },
  };
}

export default async function ArchivePage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const n = parse(page);
  if (!n) notFound();
  return (
    <Page
      title={`All digests, page ${n}`}
      field={
        <div className="mt-8 max-w-[44rem]">
          <SearchBar entry />
        </div>
      }
    >
      <h2 id="results" className="sr-only">
        Digests, newest first
      </h2>
      <ArchiveView page={n} />
    </Page>
  );
}
