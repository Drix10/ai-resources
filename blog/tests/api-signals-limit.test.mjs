import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET: signalsGET } = await loadRoute('app/api/signals/route.ts');

test('signals rejects invalid limit values', async () => {
  for (const limit of ['-5', '0', '1e3', '2.9', 'abc']) {
    const res = await signalsGET(req(`/api/signals?limit=${encodeURIComponent(limit)}`));
    assert.equal(res.status, 400, `limit=${limit}`);
    const body = await res.json();
    assert.match(body.error, /limit must be a whole number from 1 to 100/);
  }
});

test('signals limit caps the rising names', async () => {
  const res = await signalsGET(req('/api/signals?limit=3'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.rising));
  assert.ok(body.rising.length <= 3);
});

test('signals without a limit uses the default', async () => {
  const res = await signalsGET(req('/api/signals'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.rising));
  assert.ok(body.rising.length <= 20);
});

test('signals caps a limit above 100 instead of rejecting it, as /api/articles does', async () => {
  const res = await signalsGET(req('/api/signals?limit=500'));
  assert.equal(res.status, 200);
});
