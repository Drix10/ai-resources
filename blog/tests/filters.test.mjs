import test from 'node:test';
import assert from 'node:assert/strict';
import { findCategory, inSignalCategory, isRealDate, parseLimit, parsePage, parseSort } from '../lib/filters.ts';

const categories = [
  { name: 'AI Developer Tools', slug: 'ai-developer-tools' },
  { name: 'VC Firms', slug: 'vc-firms' },
];

test('API filters: category, since and limit values that cannot work are rejected, not ignored', () => {
  assert.equal(findCategory('ai developer tools', categories)?.slug, 'ai-developer-tools', 'lowercase name matches');
  assert.equal(findCategory('AI-Developer-Tools', categories)?.name, 'AI Developer Tools', 'slug spelling matches');
  assert.equal(findCategory('nope', categories), null, 'unknown category matches nothing');
  assert.equal(findCategory('', categories), null);

  assert.equal(isRealDate('2026-01-05'), true);
  assert.equal(isRealDate('2026-1-5'), false, 'not zero-padded');
  assert.equal(isRealDate('yesterday'), false);
  assert.equal(isRealDate('2026-13-45'), false, 'no such month or day');
  assert.equal(isRealDate('2026-02-30'), false, 'no such day in February');

  assert.equal(parseLimit('0'), null, 'limit=0 is an error, not 20');
  assert.equal(parseLimit('abc'), null);
  assert.equal(parseLimit('2.5'), null);
  assert.equal(parseLimit('1'), 1);
  assert.equal(parseLimit('100'), 100);
});

test('a limit above 100 saturates at 100, even one too large for a number', () => {
  assert.equal(parseLimit('500'), 100);
  assert.equal(parseLimit('9'.repeat(400)), 100);
});

test('/api/signals?category=: an unknown category is no match (the route answers 400), and filtered names keep only their categories', () => {
  assert.equal(findCategory('nope', categories), null, 'the route turns this into a 400 with the valid slugs');

  const devTools = findCategory('ai-developer-tools', categories);
  assert.equal(inSignalCategory(['AI Developer Tools', 'VC Firms'], devTools), true, 'listed by name');
  assert.equal(inSignalCategory(['VC Firms'], devTools), false, 'a name in another category only');
  assert.equal(inSignalCategory(undefined, devTools), false, 'an older signals entry with no categories is left out');
  assert.equal(inSignalCategory(undefined, null), true, 'no filter keeps every name, including older entries');
});

test('a date with trailing text is not a date', () => {
  assert.equal(isRealDate('2026-01-05xyz'), false);
});

test('API filters: sort and page values that cannot work are rejected, not silently ignored', () => {
  for (const value of ['newest', 'quick', 'quickest', 'alphabetical']) {
    assert.equal(parseSort(value), value);
  }
  for (const value of ['bogus', 'oldest', 'Newest', '']) {
    assert.equal(parseSort(value), null, `sort=${value} is an error`);
  }

  assert.equal(parsePage('1'), 1);
  assert.equal(parsePage('2'), 2);
  assert.equal(parsePage(' 3 '), 3);
  assert.equal(parsePage('10000'), 10000);
  for (const value of ['0', 'abc', '2.5', '-1', '1abc', '']) {
    assert.equal(parsePage(value), null, `page=${value} is an error`);
  }
});
