import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/weekly/feed.xml/route.ts');
const { absolute } = await loadRoute('lib/site.ts');

function feed(t, weeks) {
  const read = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', (file, ...args) =>
    String(file).endsWith('signals-history.json') ? JSON.stringify(weeks) : read(file, ...args));
  return GET(req('/weekly/feed.xml'));
}

test('weekly RSS links to each week, newest first, and escapes names', async (t) => {
  const rising = ['A & B', '<C>', 'D ]]> E', 'Fourth'].map((name) => ({ name, stories: 5, expected: 1.5, stage: 'rising' }));
  const res = feed(t, [
    { asOf: '2026-11-25', stories: 1, rising: [], mostCovered: [] },
    { asOf: '2026-12-02', stories: 42, rising, mostCovered: [{ name: 'X & <Y>', stories: 9 }] },
  ]);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/xml');
  assert.equal(res.headers.get('cache-control'), 's-maxage=3600, stale-while-revalidate');
  const xml = await res.text();
  assert.ok(xml.includes(`<atom:link href="${absolute('/weekly/feed.xml')}"`));
  const items = xml.split('<item>').slice(1);
  assert.equal(items.length, 2);
  assert.ok(items[0].includes('<title><![CDATA[Week to 2026-12-02: A & B, <C>, D ]]]]><![CDATA[> E]]></title>'));
  assert.ok(items[0].includes(`<link>${absolute('/weekly')}#week-2026-12-02</link>`));
  assert.ok(items[0].includes('<pubDate>Wed, 02 Dec 2026 00:00:00 GMT</pubDate>'));
  assert.ok(items[0].includes('<category>Signals</category>'));
  assert.ok(items[0].includes('42 stories. Rising: A &amp; B (5 vs 1.5 expected)'));
  assert.ok(items[0].includes('Fourth (5 vs 1.5 expected). Most covered: X &amp; &lt;Y&gt; (9)'));
  assert.ok(items[1].includes('Week to 2026-11-25: No rising names'));
  assert.ok(items[1].includes('1 story. Rising: none. Most covered: none.'));
});

test('empty history returns an RSS channel without items', async (t) => {
  const res = feed(t, []);
  assert.equal(res.status, 200);
  const xml = await res.text();
  assert.match(xml, /<channel>.*<\/channel>/s);
  assert.doesNotMatch(xml, /<item>/);
});
