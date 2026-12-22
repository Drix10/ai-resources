import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/api/signals/history/route.ts');

const call = (qs = '') => GET(req(qs, '/api/signals/history'));

test('default returns up to 12 weeks, newest first, with the cache header and the license', async () => {
  const res = await call();
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.weeks.length > 0, 'the history file has weeks');
  assert.ok(body.weeks.length <= 12, `${body.weeks.length} weeks is more than 12`);
  assert.equal(body.total, body.weeks.length);
  for (let i = 1; i < body.weeks.length; i += 1) assert.ok(body.weeks[i - 1].asOf > body.weeks[i].asOf, 'newest first');
  assert.match(res.headers.get('cache-control') || '', /max-age=600/);
  assert.match(body.license, /CC BY 4\.0/);
});

test('weeks=2 returns two weeks', async () => {
  const res = await call('?weeks=2');
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.weeks.length, 2);
  assert.equal(body.total, 2);
});

test('a weeks value that cannot be applied is a 400', async () => {
  for (const bad of ['0', 'abc', '13', '2.5', '0x2', '1e1']) {
    const res = await call(`?weeks=${bad}`);
    assert.equal(res.status, 400, bad);
    const body = await res.json();
    assert.ok(body.error, bad);
  }
});
