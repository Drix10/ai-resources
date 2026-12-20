// The RSS document, kept free of app imports so tests can build it directly.
// Text inside CDATA may not contain the terminator.
export const cdata = (s: string) => String(s ?? '').replace(/\]\]>/g, ']]]]><![CDATA[>');
export const xml = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export interface FeedItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  category: string;
}

const AUTHOR = 'ggdrishtant@gmail.com (Drishtant Ghosh)';
const TITLE = 'Drishtant Ghosh (Drix10) — Technical Research & Engineering Hub';
const DESCRIPTION = 'Curated technical research, system architectures, cybersecurity breakdowns, and AI engineering notes by Drishtant Ghosh (Drix10).';

export function rssDocument(siteUrl: string, items: FeedItem[], channel?: { title: string; pageUrl: string; feedUrl: string; description?: string }): string {
  const rssItems = items
    .map(
      (i) => `
    <item>
      <title><![CDATA[${cdata(i.title)}]]></title>
      <link>${xml(i.link)}</link>
      <guid>${xml(i.link)}</guid>
      <pubDate>${xml(i.pubDate)}</pubDate>
      <description><![CDATA[${cdata(i.description)}]]></description>
      <category>${xml(i.category)}</category>
      <author>${xml(AUTHOR)}</author>
    </item>`,
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(channel?.title ?? TITLE)}</title>
    <link>${xml(channel?.pageUrl ?? siteUrl)}</link>
    <description>${xml(channel?.description ?? DESCRIPTION)}</description>
    <language>en</language>
    <managingEditor>${xml(AUTHOR)}</managingEditor>
    <webMaster>${xml(AUTHOR)}</webMaster>
    <atom:link href="${xml(channel?.feedUrl ?? `${siteUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>
    ${rssItems}
  </channel>
</rss>`;
}
