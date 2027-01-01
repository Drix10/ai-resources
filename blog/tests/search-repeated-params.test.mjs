import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { register } from 'node:module';
import { renderToStaticMarkup } from 'react-dom/server';
import { blogRoot, loadRoute } from './route-helper.mjs';

// SearchPage imports client SearchBar (uses next/navigation useRouter) and DigestList (imports
// 'react' and relative './DigestRow' from a transpiled data: module). Resolve those for SSR tests.
const reactUrl = pathToFileURL(path.join(blogRoot, 'node_modules', 'react', 'index.js')).href;
const searchStub = `
export async function resolve(specifier, context, next) {
  if (specifier === 'react') {
    return { url: ${JSON.stringify(reactUrl)}, shortCircuit: true };
  }
  if (specifier === './DigestRow') {
    return next('@/components/DigestRow', context);
  }
  if (specifier === '@/components/SearchBar') {
    const code = 'import { jsx } from "react/jsx-runtime"; export default function SearchBar({ q, topic, sort }) { return jsx("form", { "data-searchbar": "1", "data-q": q, "data-topic": topic, "data-sort": sort }); }';
    return { url: 'data:text/javascript,' + encodeURIComponent(code), shortCircuit: true };
  }
  return next(specifier, context);
}
`;
register(`data:text/javascript,${encodeURIComponent(searchStub)}`);

const { default: SearchPage } = await loadRoute('app/search/page.tsx');

test('repeated q parameter uses the first value without throwing', async () => {
  const html = renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ q: ['claude', 'openai'] }) }));
  assert.match(html, /data-q="claude"/);
  assert.match(html, /matching &quot;claude&quot;/);
  assert.doesNotMatch(html, /matching &quot;openai&quot;/);
});

test('repeated search parameter uses the first value without throwing', async () => {
  const html = renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ search: ['openai', 'claude'] }) }));
  assert.match(html, /data-q="openai"/);
  assert.match(html, /matching &quot;openai&quot;/);
  assert.doesNotMatch(html, /matching &quot;claude&quot;/);
});

test('repeated topic, sort, and page parameters use their first values without throwing', async () => {
  const html = renderToStaticMarkup(
    await SearchPage({
      searchParams: Promise.resolve({
        q: ['ai', 'other'],
        topic: ['ai-developer-tools', 'robotics'],
        sort: ['quick', 'alphabetical'],
        page: ['2', '3'],
      }),
    }),
  );
  assert.match(html, /data-q="ai"/);
  assert.match(html, /data-topic="ai-developer-tools"/);
  assert.match(html, /data-sort="quick"/);
  assert.match(html, /in AI Developer Tools/);
  assert.match(html, /page 2 of /);
});
