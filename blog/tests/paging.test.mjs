import test from 'node:test';
import assert from 'node:assert/strict';
import { paginate } from '../lib/paging.ts';

const list = Array.from({ length: 5 }, (_, i) => i + 1);

test('a page inside the range returns its items and the real totals', () => {
  assert.deepEqual(paginate(list, 2, 2), { items: [3, 4], totalPages: 3, page: 2 });
});

test('a page past the end keeps its number and returns no items (the API does not repeat the last page)', () => {
  assert.deepEqual(paginate(list, 99999, 1), { items: [], totalPages: 5, page: 99999 });
  assert.deepEqual(paginate(list, 4, 2), { items: [], totalPages: 3, page: 4 });
});

test('an empty list has one page, and page 1 of it is empty', () => {
  assert.deepEqual(paginate([], 1, 20), { items: [], totalPages: 1, page: 1 });
});

test('a page that is not a positive integer falls back to page 1', () => {
  assert.equal(paginate(list, 0, 2).page, 1);
  assert.equal(paginate(list, -3, 2).page, 1);
  assert.equal(paginate(list, 1.5, 2).page, 1);
  assert.deepEqual(paginate(list, NaN, 2).items, [1, 2]);
});
