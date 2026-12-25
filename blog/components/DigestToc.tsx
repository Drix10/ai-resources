'use client';

import { useEffect, useState } from 'react';

interface Props {
  label: string;
  items: { id: string; title: string }[];
}

// The index of a digest. On wide screens it sticks beside the text and follows the
// section you are reading; on narrow screens it folds into a disclosure at the top.
export default function DigestToc({ label, items }: Props) {
  const [active, setActive] = useState(items[0]?.id ?? '');

  useEffect(() => {
    const targets = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;
    const visible = new Set<string>();
    const pick = () => {
      // The first item (in reading order) that is inside the band is the one being read; at the very
      // bottom of the page the last item wins, since short final sections never reach the band.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) return setActive(items[items.length - 1].id);
      const first = items.find((i) => visible.has(i.id));
      if (first) setActive(first.id);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        pick();
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0 },
    );
    window.addEventListener('scroll', pick, { passive: true });
    targets.forEach((t) => observer.observe(t));
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', pick);
    };
  }, [items]);

  const list = (
    <ol onClick={(e) => {
      // Picking an item in the folded mobile list closes it.
      const details = (e.target as HTMLElement).closest('details');
      if (details) details.open = false;
    }}>
      {items.map((item, i) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? 'location' : undefined}
            className={`flex gap-3 border-l px-3 py-2 text-[0.9375rem] leading-snug transition-colors ${
              active === item.id ? 'border-l-accent bg-sunk text-ink' : 'hover:border-l-accent hover:text-ink'
            }`}
          >
            <span className="w-4 shrink-0 text-right tabular-nums text-faint">{i + 1}</span>
            <span>{item.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav aria-label={label} className="hidden lg:block">
        <div className="scroll-thin sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto pr-2">
          <h2 className="label mb-4 text-faint">{label}</h2>
          {list}
        </div>
      </nav>

      <details className="border border-edge lg:hidden">
        <summary className="label cursor-pointer list-none px-4 py-4 text-ink [&::-webkit-details-marker]:hidden">
          {label} ({items.length})
        </summary>
        <div className="border-t p-3">{list}</div>
      </details>
    </>
  );
}
