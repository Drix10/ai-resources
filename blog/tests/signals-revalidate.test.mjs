import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute } from './route-helper.mjs';

// The page shows "no newer briefings since then" when isStale(file.asOf) is true, and isStale() reads the clock.
// A page built once and never revalidated can only change that note on a deploy, so it has to be rebuilt on a
// schedule: this pins the daily rebuild in place.
const page = await loadRoute('app/signals/page.tsx');

test('the signals page is rebuilt daily, so its stale note does not wait for a deploy', () => {
  assert.equal(page.revalidate, 86400);
});
