import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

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
  const res = await GET(req('/api/articles?since=2026-12-10&until=2026-12-10&limit=5'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.items));
  assert.ok(body.items.every((item) => item.date === '2026-12-10'));
});

test('accepts a normal date range where since is before until', async () => {
  const res = await GET(req('/api/articles?since=2026-12-01&until=2026-12-20&limit=5'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.items));
  assert.ok(body.items.every((item) => item.date >= '2026-12-01' && item.date <= '2026-12-20'));
});
