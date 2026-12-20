// An unknown category is a 400 that a CDN must not keep: the category can be added tomorrow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET: signalsGET } = await loadRoute('app/api/signals/route.ts');
const { GET: articlesGET } = await loadRoute('app/api/articles/route.ts');

const cacheControl = (res) => res.headers.get('cache-control') || '';

test('an unknown category on /api/signals is not cached publicly', async () => {
  const res = await signalsGET(req('/api/signals?category=no-such-category'));
  assert.equal(res.status, 400);
  const header = cacheControl(res);
  assert.ok(header, 'the 400 carries a Cache-Control header');
  assert.doesNotMatch(header, /public/);
  assert.doesNotMatch(header, /s-maxage/);
  assert.match(header, /no-store/);
});

test('an unknown category on /api/articles is not cached publicly', async () => {
  const res = await articlesGET(req('/api/articles?category=no-such-category'));
  assert.equal(res.status, 400);
  const header = cacheControl(res);
  assert.ok(header, 'the 400 carries a Cache-Control header');
  assert.doesNotMatch(header, /public/);
  assert.doesNotMatch(header, /s-maxage/);
  assert.match(header, /no-store/);
});

test('a bad limit stays cacheable, because it never becomes valid', async () => {
  const res = await articlesGET(req('/api/articles?limit=0'));
  assert.equal(res.status, 400);
  assert.match(cacheControl(res), /public/);
});

test('a known category keeps the normal public header', async () => {
  for (const [GET, path] of [[signalsGET, '/api/signals'], [articlesGET, '/api/articles']]) {
    const res = await GET(req(`${path}?category=ai-companies-and-ventures`));
    assert.equal(res.status, 200, path);
    assert.match(cacheControl(res), /public/, path);
  }
});
