import Link from 'next/link';
import { topicHref } from '@/lib/site';

// The topic list beside the archive. Every entry is a plain link to a static, indexable topic page.
export default function TopicRail({
  topics,
  total,
  active,
}: {
  topics: { name: string; slug: string; count: number }[];
  total: number;
  active?: string;
}) {
  const row = (current: boolean) =>
    `flex justify-between gap-3 border-l px-3 py-1.5 transition-colors ${current ? 'border-l-accent bg-sunk text-ink' : 'hover:border-l-accent hover:text-ink'}`;
  return (
    <aside className="hidden lg:block">
      <nav aria-label="Topics" className="scroll-thin sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 text-[0.9375rem] leading-snug">
        <h2 className="label mb-4 text-faint">Topics</h2>
        <ul>
          <li>
            <Link href="/" className={row(!active)} aria-current={!active ? 'page' : undefined}>
              <span>All topics</span>
              <span className="tabular-nums text-faint">{total.toLocaleString('en-US')}</span>
            </Link>
          </li>
          {topics.map((t) => (
            <li key={t.slug}>
              <Link href={topicHref(t.slug)} className={row(active === t.slug)} aria-current={active === t.slug ? 'page' : undefined}>
                <span>{t.name}</span>
                <span className="tabular-nums text-faint">{t.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
