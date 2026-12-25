import Link from 'next/link';
import { cleanTitle, formatDate, type ArticleSummary } from '@/lib/markdown';

// One digest in a list: what it opens with, what else is inside, and where it sits.
export default function DigestRow({
  article,
  showTopic = true,
  showDate = true,
}: {
  article: ArticleSummary;
  showTopic?: boolean;
  showDate?: boolean;
}) {
  const count = article.itemCount ?? article.items?.length ?? 0;
  const rest = (article.items || []).slice(1, 4).map(cleanTitle);
  const more = Math.max(0, count - 1 - rest.length);

  return (
    <article className="border-b">
      {/* No prefetch: most digests render on first visit, so prefetching a list renders (and ISR-writes) every row. */}
      <Link href={`/articles/${article.slug}`} prefetch={false} className="group grid gap-x-10 gap-y-3 py-6 sm:grid-cols-[minmax(0,1fr)_10.5rem]">
        <div>
          <h3 className="text-[1.3125rem] leading-snug [text-wrap:pretty] tracking-[-0.02em] transition-colors group-hover:text-ice">{cleanTitle(article.title)}</h3>
          {article.description && <p className="mt-1.5 line-clamp-2 max-w-[68ch] text-[1rem] leading-[1.55]">{article.description}</p>}
          {rest.length > 0 && (
            <p className="mt-2 line-clamp-2 max-w-[72ch] text-[0.9375rem] leading-[1.5] text-faint">
              Also covers {rest.join(', ')}
              {more > 0 ? ` and ${more} more` : ''}.
            </p>
          )}
        </div>
        <p className="flex flex-wrap gap-x-3 text-[0.875rem] leading-snug text-faint sm:flex-col sm:gap-y-1 sm:pt-1.5 sm:text-right">
          {showTopic && <span>{article.category}</span>}
          {showDate && <span>{formatDate(article.date)}</span>}
          <span>{count > 1 ? `${count} items` : `${article.readingTimeMinutes} min read`}</span>
        </p>
      </Link>
    </article>
  );
}
