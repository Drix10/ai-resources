import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { sitemapEntries } = await loadRoute('lib/sitemap.ts');
const llms = await loadRoute('app/llms.txt/route.ts');

// A fixed topics file: the live one moves every day.
const topics = {
  topics: [
    { slug: 'openai', name: 'OpenAI', about: 'A company.', count: 12, newest: '2026-12-10', items: [] },
    { slug: 'claude', name: 'Claude', about: 'A model.', count: 8, newest: '2026-12-21', items: [] },
  ],
  timeline: [
    { date: '2026-12-21', title: 'Claude 5', category: 'AI Developer Tools', briefing: 'https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-316.md' },
    { date: '2026-11-02', title: 'Older release', category: 'AI Developer Tools', briefing: 'https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-300.md' },
  ],
};

const urls = (entries) => entries.map((e) => e.url);

test('the topics index, the timeline and every topic page are in the sitemap, with the newest date they list', () => {
  const entries = sitemapEntries({ topics });
  const byUrl = new Map(entries.map((e) => [e.url, e.lastModified]));
  assert.ok(byUrl.has('https://blogs.drix10.com/topics'), 'the topics index');
  assert.ok(byUrl.has('https://blogs.drix10.com/timeline'), 'the timeline');
  assert.ok(byUrl.has('https://blogs.drix10.com/topics/openai'), 'a topic page');
  assert.ok(byUrl.has('https://blogs.drix10.com/topics/claude'), 'a topic page');
  // The index carries the newest topic, the timeline the newest release, a topic page its own newest briefing.
  assert.equal(byUrl.get('https://blogs.drix10.com/topics').toISOString(), '2026-12-21T00:00:00.000Z');
  assert.equal(byUrl.get('https://blogs.drix10.com/timeline').toISOString(), '2026-12-21T00:00:00.000Z');
  assert.equal(byUrl.get('https://blogs.drix10.com/topics/openai').toISOString(), '2026-12-10T00:00:00.000Z');
});

test('without a topics file the sitemap carries none of those entries', () => {
  const entries = sitemapEntries({ topics: null });
  const all = urls(entries);
  assert.equal(all.filter((u) => u.includes('/topics')).length, 0);
  assert.equal(all.filter((u) => u.endsWith('/timeline')).length, 0);
});

test('llms.txt points agents at the topics index and the timeline', async () => {
  const res = await llms.GET();
  const text = await res.text();
  assert.match(text, /https:\/\/blogs\.drix10\.com\/topics\b/);
  assert.match(text, /https:\/\/blogs\.drix10\.com\/timeline\b/);
  assert.match(text, /https:\/\/blogs\.drix10\.com\/api\/timeline\?/, 'and the JSON behind the timeline');
});
