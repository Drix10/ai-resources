import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { blogRoot, loadRoute, req } from './route-helper.mjs';

const { GET: signalsGET } = await loadRoute('app/api/signals/route.ts');
const { GET: articlesGET } = await loadRoute('app/api/articles/route.ts');
const { GET: categoriesGET } = await loadRoute('app/api/categories/route.ts');
const { GET: healthGET } = await loadRoute('app/api/health/route.ts');
const signalsData = JSON.parse(fs.readFileSync(path.join(blogRoot, 'lib', 'signals.json'), 'utf8'));

test('signals rejects an unknown category with the valid slugs', async () => {
  const res = await signalsGET(req('/api/signals?category=no-such-category'));
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /Unknown category/);
  assert.ok(Array.isArray(body.categories) && body.categories.length > 0);
});

test('signals filters rising names and mostCovered by category', async () => {
  // The daily build rewrites signals.json, so a quiet week may have no most-covered name: that is not a failure.
  const covered = signalsData.mostCovered.find((m) => m.categories?.length);
  if (!covered) return;
  const category = covered.categories[0];
  const res = await signalsGET(req(`/api/signals?category=${encodeURIComponent(category)}`));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.mostCovered.length > 0);
  assert.ok(body.mostCovered.every((m) => m.categories.includes(category)));
  assert.ok(body.rising.every((s) => s.categories.includes(category)));
  assert.match(res.headers.get('cache-control'), /max-age=600/);
});

test('articles rejects unknown category, impossible since dates and invalid limits', async () => {
  const queries = [
    '?category=no-such-category',
    '?since=2026-02-30',
    '?since=2026-1-5',
    '?limit=0',
    '?limit=abc',
    '?limit=2.5',
  ];
  for (const query of queries) {
    const res = await articlesGET(req(`/api/articles${query}`));
    assert.equal(res.status, 400, query);
    const body = await res.json();
    assert.ok(body.error, `${query} must explain the error`);
  }
});

test('articles returns a page with the public cache header', async () => {
  const res = await articlesGET(req('/api/articles?limit=2'));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /max-age=600/);
  const body = await res.json();
  assert.ok(Array.isArray(body.items));
  assert.ok(body.items.length <= 2);
  assert.equal(typeof body.total, 'number');
  assert.equal(typeof body.totalPages, 'number');
});

test('categories returns each category with its slug, counts and links', async () => {
  const res = await categoriesGET();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /max-age=600/);
  const body = await res.json();
  assert.ok(Array.isArray(body.items) && body.items.length > 0);
  assert.equal(body.total, body.items.length);
  for (const item of body.items) {
    assert.equal(typeof item.name, 'string');
    assert.equal(typeof item.slug, 'string');
    assert.equal(typeof item.count, 'number');
    assert.match(item.url, /^https:\/\//);
    assert.match(item.llms, /^https:\/\//);
  }
  assert.equal(typeof body.license, 'string');
});

test('health returns archive counts and the newest briefing date', async () => {
  const res = await healthGET();
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /max-age=600/);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(typeof body.briefings, 'number');
  assert.ok(body.briefings > 0);
  assert.match(body.newestBriefing, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(body.signalsAsOf === null || /^\d{4}-\d{2}-\d{2}$/.test(body.signalsAsOf));
});
