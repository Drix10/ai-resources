import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET: getSignals } = await loadRoute('app/api/signals/route.ts');

test('signals rejects an invalid limit with a 400', async () => {
  for (const value of ['-5', '0', '1e3', '2.9', 'abc']) {
    const res = await getSignals(req(`/api/signals?limit=${encodeURIComponent(value)}`));
    assert.equal(res.status, 400, value);
    const body = await res.json();
    assert.match(body.error, /limit/i, value);
  }
});

test('signals caps rising names at a valid limit and defaults to 20', async () => {
  const capped = await getSignals(req('/api/signals?limit=3'));
  assert.equal(capped.status, 200);
  const cappedBody = await capped.json();
  assert.ok(Array.isArray(cappedBody.rising));
  assert.ok(cappedBody.rising.length <= 3);

  const [defaulted, twenty] = await Promise.all([
    getSignals(req('/api/signals')),
    getSignals(req('/api/signals?limit=20')),
  ]);
  assert.equal(defaulted.status, 200);
  assert.equal(twenty.status, 200);
  assert.deepEqual(await defaulted.json(), await twenty.json());
});
