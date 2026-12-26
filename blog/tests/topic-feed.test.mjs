import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRoute, req } from './route-helper.mjs';

const { topicFeedItems } = await loadRoute('lib/topic-feed.ts');
const { rssDocument } = await loadRoute('lib/feed.ts');
const { SITE_URL, absolute } = await loadRoute('lib/site.ts');
const { getTopics } = await loadRoute('lib/topics.ts');
const { GET } = await loadRoute('app/topics/[slug]/feed.xml/route.ts');

test('topic items keep their order and absolute links, skip undated entries and escape RSS', () => {
  const item = { date: '2026-01-02', title: 'A ]]> B', category: 'Tools & APIs', briefing: 'https://example.org/a?x=1&y=2' };
  const items = topicFeedItems([
    item,
    { ...item, date: '', title: 'Undated' },
    { ...item, date: '2026-01-01', title: 'Earlier', briefing: '/articles/earlier' },
  ]);
  assert.deepEqual(items.map((i) => i.title), ['A ]]> B', 'Earlier']);
  assert.equal(items[0].pubDate, 'Fri, 02 Jan 2026 00:00:00 GMT');
  assert.equal(items[0].link, item.briefing);
  assert.equal(items[1].link, absolute('/articles/earlier'));
  const xml = rssDocument(SITE_URL, items);
  assert.ok(xml.includes('<category>Tools &amp; APIs</category>'));
  assert.ok(xml.includes('<link>https://example.org/a?x=1&amp;y=2</link>'));
  assert.ok(xml.includes('<title><![CDATA[A ]]]]><![CDATA[> B]]></title>'));
});

test('an item with a malformed date is skipped, never published as "Invalid Date"', () => {
  const base = { title: 'T', category: 'C', briefing: 'https://example.org/a' };
  const items = topicFeedItems([{ ...base, date: 'not a date' }, { ...base, date: '2026-13-45' }, { ...base, date: '2026-01-02' }]);
  assert.equal(items.length, 1);
  assert.ok(items.every((i) => !/Invalid/.test(i.pubDate)));
});

test('a known topic serves RSS with the archive cache policy and its own channel links', async () => {
  const topic = getTopics().topics.find((t) => t.items.some((item) => item.date));
  const page = '/topics/' + topic.slug;
  const res = await GET(req(page + '/feed.xml'), { params: Promise.resolve({ slug: topic.slug }) });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/xml');
  assert.equal(res.headers.get('cache-control'), 's-maxage=3600, stale-while-revalidate');
  const xml = await res.text();
  assert.ok(xml.includes(`<link>${absolute(page)}</link>`), 'the channel link is the topic page, not the Markdown source');
  assert.ok(!xml.includes('github.com/Drix10/ai-resources/blob/main/topics/'), 'no GitHub link is left in the channel');
  assert.ok(xml.includes('<atom:link href="' + absolute(page) + '/feed.xml"'));
  assert.ok(xml.includes('<item>'));
});

test('an unknown topic returns 404', async () => {
  const res = await GET(req('/topics/unknown/feed.xml'), { params: Promise.resolve({ slug: 'unknown' }) });
  assert.equal(res.status, 404);
});
