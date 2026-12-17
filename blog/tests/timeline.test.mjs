import assert from 'node:assert/strict';
import test from 'node:test';
import { groupByMonth } from '../lib/timeline.ts';

test('months and releases are newest first, keeping the original order for ties', () => {
  const december = { date: '2025-12-31', title: 'December' };
  const january = { date: '2026-01-01', title: 'First' };
  const sameDay = { date: '2026-01-01', title: 'Second' };
  const latest = { date: '2026-01-20', title: 'Latest' };
  const items = Object.freeze([december, january, latest, sameDay]);
  assert.deepEqual(groupByMonth(items), [
    { label: 'January 2026', items: [latest, january, sameDay] },
    { label: 'December 2025', items: [december] },
  ]);
});

test('undated or unparseable entries do not create a month', () => {
  const release = { date: '2026-12-01', title: 'Launch' };
  assert.deepEqual(groupByMonth([{ date: '' }, release, { date: 'invalid' }]), [
    { label: 'December 2026', items: [release] },
  ]);
  assert.deepEqual(groupByMonth([]), []);
  assert.deepEqual(groupByMonth([{ date: '' }]), []);
});
