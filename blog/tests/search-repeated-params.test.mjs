import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadRoute } from './route-helper.mjs';

const { default: SearchPage } = await loadRoute('app/search/page.tsx');

test('repeated q parameter uses the first value without throwing', () => {
  const html = renderToStaticMarkup(SearchPage({ searchParams: { q: ['claude', 'openai'] } }));
  assert.match(html, /matching &quot;claude&quot;/);
  assert.doesNotMatch(html, /matching &quot;openai&quot;/);
});

test('repeated search parameter uses the first value without throwing', () => {
  const html = renderToStaticMarkup(SearchPage({ searchParams: { search: ['openai', 'claude'] } }));
  assert.match(html, /matching &quot;openai&quot;/);
  assert.doesNotMatch(html, /matching &quot;claude&quot;/);
});

test('repeated topic, sort, and page parameters use their first values without throwing', () => {
  const html = renderToStaticMarkup(
    SearchPage({
      searchParams: {
        q: ['ai', 'other'],
        topic: ['ai-developer-tools', 'robotics'],
        sort: ['quick', 'alphabetical'],
        page: ['2', '3'],
      },
    }),
  );
  assert.match(html, /matching &quot;ai&quot;/);
  assert.match(html, /in AI Developer Tools/);
  assert.match(html, /page 2 of /);
});
