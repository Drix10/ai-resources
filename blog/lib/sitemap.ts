import { getAllArticles, getAllCategories } from '@/lib/markdown';
import { getWeeks, type Week } from '@/lib/weekly';
import { getTopics, type TopicsFile } from '@/lib/topics';
import { PAGE_SIZE, SITE_URL, absolute, archiveHref, topicHref } from '@/lib/site';

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
}

const asDate = (iso: string | undefined) => {
  const d = new Date(`${String(iso || '').slice(0, 10)}T00:00:00Z`);
  return isNaN(d.getTime()) ? undefined : d;
};

// Every indexable URL, with the date of the newest thing on that page. Search results, the API and
// query-string views are deliberately absent. Google ignores priority and changefreq, so they are
// not set rather than set to the same value everywhere.
export function sitemapEntries({ weeks = getWeeks(), topics = getTopics() }: { weeks?: Week[]; topics?: TopicsFile | null } = {}): SitemapEntry[] {
  const articles = getAllArticles();
  const categories = getAllCategories();
  const newest = asDate(articles[0]?.date);

  const entries: SitemapEntry[] = [{ url: SITE_URL, lastModified: newest }, { url: absolute('/categories'), lastModified: newest }, { url: absolute('/signals'), lastModified: newest }];

  // The topics index, the release timeline and one page per topic: written by the daily build, so absent until it
  // has run once. The index and the timeline carry the newest thing they list.
  if (topics) {
    const newestTopic = topics.topics.reduce((newest, t) => (t.newest > newest ? t.newest : newest), '');
    const newestRelease = topics.timeline.reduce((newest, item) => (item.date > newest ? item.date : newest), '');
    entries.push({ url: absolute('/topics'), lastModified: asDate(newestTopic) }, { url: absolute('/timeline'), lastModified: asDate(newestRelease) });
    for (const topic of topics.topics) entries.push({ url: absolute(`/topics/${topic.slug}`), lastModified: asDate(topic.newest) });
  }

  // The weekly pages exist only once there is a week to show, and their date is that newest week.
  if (weeks.length > 0) {
    const newestWeek = asDate(weeks[0]?.asOf);
    entries.push({ url: absolute('/weekly'), lastModified: newestWeek }, { url: absolute('/weekly/feed.xml'), lastModified: newestWeek });
  }

  const archivePages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  for (let p = 2; p <= archivePages; p++) {
    entries.push({ url: absolute(archiveHref(p)), lastModified: asDate(articles[(p - 1) * PAGE_SIZE]?.date) });
  }

  for (const category of categories) {
    const inTopic = articles.filter((a) => a.categorySlug === category.slug);
    const pages = Math.max(1, Math.ceil(inTopic.length / PAGE_SIZE));
    for (let p = 1; p <= pages; p++) {
      entries.push({ url: absolute(topicHref(category.slug, p)), lastModified: asDate(inTopic[(p - 1) * PAGE_SIZE]?.date) });
    }
  }

  for (const article of articles) {
    entries.push({ url: article.canonicalUrl || absolute(`/articles/${article.slug}`), lastModified: asDate(article.date) });
  }
  return entries;
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The sitemaps.org document for a list of entries.
export function sitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((e) => ['<url>', `<loc>${escapeXml(e.url)}</loc>`, ...(e.lastModified ? [`<lastmod>${e.lastModified.toISOString()}</lastmod>`] : []), '</url>'].join('\n'))
    .join('\n');
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', urls, '</urlset>', ''].join('\n');
}
