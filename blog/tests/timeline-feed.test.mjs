import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/timeline/feed.xml/route.ts');
const { timelineFeedItems } = await loadRoute('lib/timeline-feed.ts');
const { absolute } = await loadRoute('lib/site.ts');

const release = (date, title) => ({
  date, title, category: 'Models & tools', briefing: `https://example.com/releases/${date}`,
});

function feed(t, timeline) {
  const read = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', (file, ...args) =>
    String(file).endsWith('topics.json') ? JSON.stringify({ topics: [], timeline }) : read(file, ...args));
  return GET(req('/timeline/feed.xml'));
}

test('timeline RSS orders releases and escapes XML and CDATA', async (t) => {
  const res = feed(t, [
    release('2026-12-01', 'Earlier'),
    release('2026-12-03', 'A & <B> ]]> C'),
    release('', 'Undated'),
  ]);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/xml');
  const xml = await res.text();
  assert.ok(xml.includes(`<atom:link href="${absolute('/timeline/feed.xml')}"`));
  const items = xml.split('<item>').slice(1);
  assert.equal(items.length, 2);
  assert.ok(items[0].includes('<title><![CDATA[A & <B> ]]]]><![CDATA[> C]]></title>'));
  assert.ok(items[0].includes('<link>https://example.com/releases/2026-12-03</link>'));
  assert.ok(items[0].includes('<pubDate>Thu, 03 Dec 2026 00:00:00 GMT</pubDate>'));
  assert.ok(items[0].includes('<category>Models &amp; tools</category>'));
  assert.ok(items[1].includes('Earlier'));
});

test('timeline feed caps releases at 20 without mutating input', () => {
  const releases = Array.from({ length: 25 }, (_, i) =>
    release(`2026-12-${String(i + 1).padStart(2, '0')}`, String(i)));
  const items = timelineFeedItems(releases);
  assert.equal(items.length, 20);
  assert.equal(items[0].title, '24');
  assert.equal(releases[0].title, '0');
});

test('an empty timeline produces a channel without items', async (t) => {
  const xml = await feed(t, []).text();
  assert.match(xml, /<channel>.*<\/channel>/s);
  assert.doesNotMatch(xml, /<item>/);
});

test('a real GitHub digest link becomes an absolute article link on this blog', () => {
  const real = JSON.parse(fs.readFileSync(new URL('../lib/topics.json', import.meta.url), 'utf8')).timeline[0];
  const [item] = timelineFeedItems([real]);
  assert.ok(item.link.startsWith(absolute('/articles/')), item.link);
});
