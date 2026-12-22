import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute } from './route-helper.mjs';

// Through the loader, so the helper's own extensionless imports resolve.
const { topSources, getSourceIndex } = await loadRoute('lib/sources.ts');

const entry = (handle, count) => ({ handle, count, newestDate: '2026-12-01', categories: [] });

test('the page lists the most cited handles first, capped at the limit', () => {
  const index = [entry('a', 30), entry('b', 20), entry('c', 10)];
  assert.deepEqual(topSources(index, 2).map((s) => s.handle), ['a', 'b']);
  assert.equal(topSources(index, 100).length, 3);
  assert.deepEqual(topSources(index, 0), []);
});

test('the real index is ordered by briefing count, and the page shows at most 100 of it', () => {
  const index = getSourceIndex();
  assert.ok(index.length > 0, 'the archive cites at least one account');
  for (let i = 1; i < index.length; i += 1) assert.ok(index[i - 1].count >= index[i].count, `position ${i} is out of order`);
  assert.equal(topSources(index, 100).length, Math.min(100, index.length));
  assert.ok(index.every((s) => /^[a-z0-9_]{1,15}$/.test(s.handle)), 'handles are lower-case and without the @');
});
