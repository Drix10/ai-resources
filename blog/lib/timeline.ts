import type { TopicItem } from './topics';

const month = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function groupByMonth(items: TopicItem[]) {
  const dated = items.filter((item) => item.date && !Number.isNaN(Date.parse(item.date)));
  dated.sort((a, b) => b.date.localeCompare(a.date));

  const groups = new Map<string, TopicItem[]>();
  for (const item of dated) {
    const label = month.format(new Date(item.date));
    const group = groups.get(label);
    if (group) group.push(item);
    else groups.set(label, [item]);
  }
  return Array.from(groups, ([label, items]) => ({ label, items }));
}
