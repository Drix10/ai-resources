import Link from 'next/link';

interface Props {
  page: number;
  totalPages: number;
  href: (page: number) => string;
}

// Plain links, so every page is crawlable and works without JavaScript.
export default function Pagination({ page, totalPages, href }: Props) {
  if (totalPages <= 1) return null;

  const reach = 2;
  const pages: (number | 'gap')[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= reach) pages.push(p);
    else if (pages[pages.length - 1] !== 'gap') pages.push('gap');
  }

  const item = 'label grid h-11 min-w-11 place-items-center border px-3.5';

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={`${item} text-ink transition-colors hover:border-ice hover:text-ice`}>
          Previous
        </Link>
      ) : (
        <span className={`${item} text-faint/60`} aria-disabled="true">
          Previous
        </span>
      )}
      {pages.map((p, i) =>
        p === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 text-faint" aria-hidden>
            &hellip;
          </span>
        ) : p === page ? (
          <span key={p} aria-current="page" className={`${item} border-ink bg-ink text-paper`}>
            {p}
          </span>
        ) : (
          <Link key={p} href={href(p)} className={`${item} transition-colors hover:border-ice hover:text-ice`}>
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className={`${item} text-ink transition-colors hover:border-ice hover:text-ice`}>
          Next
        </Link>
      ) : (
        <span className={`${item} text-faint/60`} aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  );
}
