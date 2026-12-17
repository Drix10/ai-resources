import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute } from './route-helper.mjs';

const { buildSourceIndex, getSourceIndex } = await loadRoute('lib/sources.ts');

function makeArticle(overrides) {
  return {
    slug: '2026-10-01-test',
    category: '__test-nonexistent__',
    categorySlug: 'ai-developer-tools',
    filename: 'missing.md',
    filePath: '__nonexistent__/missing.md',
    title: 'Test Briefing',
    description: '',
    searchKeywords: '',
    date: '2026-10-01',
    readingTimeMinutes: 2,
    ...overrides,
  };
}

test('buildSourceIndex aggregates counts, newestDate, and categories case-insensitively', () => {
  const articles = [
    makeArticle({
      slug: 'a1',
      categorySlug: 'ai-models',
      date: '2026-10-01',
      description: '[Post 1](https://x.com/AliceDev/status/1) [Post 2](https://twitter.com/@BobAI/status/2)',
    }),
    makeArticle({
      slug: 'a2',
      categorySlug: 'ai-developer-tools',
      date: '2026-10-05',
      description: '[Post 3](https://x.com/alicedev/status/3) [Post 4](https://mobile.x.com/AliceDev/status/4)',
    }),
    makeArticle({
      slug: 'a3-no-sources',
      categorySlug: 'ai-research',
      date: '2026-10-10',
      description: 'No external links here.',
    }),
  ];

  const index = buildSourceIndex(articles);
  assert.equal(index.length, 2);
  assert.deepEqual(index[0], {
    handle: 'alicedev',
    count: 2,
    newestDate: '2026-10-05',
    categories: ['ai-developer-tools', 'ai-models'],
  });
  assert.deepEqual(index[1], {
    handle: 'bobai',
    count: 1,
    newestDate: '2026-10-01',
    categories: ['ai-models'],
  });
});

test('getSourceIndex returns a non-empty cached index for the repository archive', () => {
  const first = getSourceIndex();
  const second = getSourceIndex();
  assert.equal(first, second);
  assert.ok(Array.isArray(first) && first.length > 0);
});

test('links that are not accounts are not sources: X routes, hashtags and impossible handles', () => {
  const index = buildSourceIndex([
    makeArticle({
      slug: 'routes',
      description: [
        '[tag](https://x.com/hashtag/SoftBank?src=hashtag_click)',
        '[web](https://x.com/i/web/status/1)',
        '[find](https://x.com/search?q=ai)',
        '[long](https://x.com/this_handle_is_too_long/status/2)',
        '[dash](https://x.com/ai-content-creation)',
        '[real](https://x.com/RealAccount_1/status/3)',
      ].join(' '),
    }),
  ]);
  assert.deepEqual(index.map((e) => e.handle), ['realaccount_1']);
});

test('the archive index has no X route among its handles', () => {
  const handles = new Set(getSourceIndex().map((e) => e.handle));
  for (const route of ['hashtag', 'i', 'search', 'home', 'intent']) assert.equal(handles.has(route), false, route);
  assert.ok(getSourceIndex().every((e) => /^[a-z0-9_]{1,15}$/.test(e.handle)));
});
