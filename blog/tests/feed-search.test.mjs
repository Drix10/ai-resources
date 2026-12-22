import test from 'node:test';
import assert from 'node:assert/strict';
import { rssDocument } from '../lib/feed.ts';
import { searchTerms } from '../lib/terms.ts';

// Well-formed for an XML parser: outside CDATA, every "&" starts an entity and no "<" opens a stray tag.
const outsideCdata = (doc) => doc.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '');

test('the RSS feed is well-formed: static text and item fields are escaped', () => {
  const doc = rssDocument('https://blog.example', [
    { title: 'A & B ]]> <b>', link: 'https://blog.example/a?x=1&y=2', pubDate: 'Wed, 09 Dec 2026 00:00:00 GMT', description: 'x ]]> y & z', category: 'R&D <AI>' },
  ]);
  const rest = outsideCdata(doc);
  assert.equal(rest.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/g), null, 'no bare ampersand');
  assert.match(doc, /<title>Drishtant Ghosh \(Drix10\) — Technical Research &amp; Engineering Hub<\/title>/);
  assert.match(doc, /<category>R&amp;D &lt;AI&gt;<\/category>/);
  assert.match(doc, /<link>https:\/\/blog\.example\/a\?x=1&amp;y=2<\/link>/);
  // Every opened tag is closed: count element starts and ends outside CDATA and the declaration.
  const opens = (rest.match(/<[a-z:]+[\s>]/gi) || []).length - (rest.match(/<[a-z:]+[^>]*\/>/gi) || []).length;
  const closes = (rest.match(/<\/[a-z:]+>/gi) || []).length;
  assert.equal(opens, closes);
});

test('search terms: letters and digits only; a query with none matches nothing', () => {
  assert.deepEqual(searchTerms('Claude 4.5 & GPT'), ['claude', '4', '5', 'gpt']);
  assert.deepEqual(searchTerms(''), [], 'no query means no filter');
  assert.deepEqual(searchTerms('   '), [], 'blank is no query');
  assert.equal(searchTerms('日本'), null);
  assert.equal(searchTerms('!!!'), null);
  assert.deepEqual(searchTerms('C++'), ['cplusplus'], 'a symbol name is one token, not its first letter');
});

test('a category feed advertises its own channel and preserves the item format', () => {
  const base = 'https://blog.example';
  const pageUrl = base + '/categories/ai-education';
  const items = [{
    title: 'Lesson', link: base + '/articles/lesson', pubDate: 'Mon, 14 Dec 2026 00:00:00 GMT',
    description: 'Example', category: 'AI Education',
  }];
  const doc = rssDocument(base, items, { title: 'AI Education & research', pageUrl, feedUrl: pageUrl + '/feed.xml' });
  assert.ok(doc.includes('<title>AI Education &amp; research</title>'));
  assert.ok(doc.includes('<link>' + pageUrl + '</link>'));
  assert.ok(doc.includes('href="' + pageUrl + '/feed.xml" rel="self"'));
  assert.equal(doc.match(/<item>[\s\S]*?<\/item>/)[0], rssDocument(base, items).match(/<item>[\s\S]*?<\/item>/)[0]);
});
