import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRoute, req } from './route-helper.mjs';

// Real days from the archive, so the accepted ranges below must return briefings, not just an empty list.
const { articles } = JSON.parse(fs.readFileSync(new URL('../lib/articles-index.json', import.meta.url), 'utf8'));
const days = [...new Set(articles.map((a) => a.date))].sort();
const [first, last] = [days[0], days.at(-1)];

const { GET } = await loadRoute('app/api/articles/route.ts');

test('returns 400 with no-store headers when since is after until', async () => {
  const res = await GET(req('/api/articles?since=2026-12-20&until=2026-12-01'));
  assert.equal(res.status, 400);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const body = await res.json();
  assert.match(body.error, /since is after until/);
  assert.deepEqual(body.items, []);
});

test('accepts equal since and until dates', async () => {
  const res = await GET(req(`/api/articles?since=${last}&until=${last}&limit=5`));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.items.length > 0);
  assert.ok(body.items.every((item) => item.date === last));
});

test('accepts a normal date range where since is before until', async () => {
  const res = await GET(req(`/api/articles?since=${first}&until=${last}&limit=5`));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.items.length > 0);
  assert.ok(body.items.every((item) => item.date >= first && item.date <= last));
});
