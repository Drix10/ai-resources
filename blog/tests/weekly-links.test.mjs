// /weekly is linked from the sitemap, llms.txt and the signals page (issue #216).
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRoute, req } from './route-helper.mjs';

const { sitemapEntries } = await loadRoute('lib/sitemap.ts');
const { getWeeks } = await loadRoute('lib/weekly.ts');
const { absolute } = await loadRoute('lib/site.ts');
const { GET: llmsTxt } = await loadRoute('app/llms.txt/route.ts');

test('the weekly page and its feed are in the sitemap, dated by the newest week', () => {
  const weeks = getWeeks();
  assert.ok(weeks.length > 0, 'the fixture history has weeks');
  const entries = sitemapEntries();
  const page = entries.find((e) => e.url === absolute('/weekly'));
  const feed = entries.find((e) => e.url === absolute('/weekly/feed.xml'));
  assert.ok(page, 'the weekly page is listed');
  assert.ok(feed, 'the weekly feed is listed');
  assert.equal(page.lastModified?.toISOString().slice(0, 10), weeks[0].asOf);
  assert.equal(feed.lastModified?.toISOString().slice(0, 10), weeks[0].asOf);
});

test('with no weeks at all, neither weekly URL is listed', () => {
  const urls = sitemapEntries({ weeks: [] }).map((e) => e.url);
  assert.ok(!urls.includes(absolute('/weekly')));
  assert.ok(!urls.includes(absolute('/weekly/feed.xml')));
  assert.ok(urls.includes(absolute('/signals')), 'the rest of the sitemap is unchanged');
});

test('llms.txt points an agent at the weekly page and its feed', async () => {
  const res = await llmsTxt();
  const text = await res.text();
  assert.match(text, /\/weekly(?![\w/])/, 'the page itself, not only the feed');
  assert.match(text, /\/weekly\/feed\.xml/);
  assert.doesNotMatch(text, /\/api\/signals\/history/, 'no link to a route that does not exist yet (#214)');
});
