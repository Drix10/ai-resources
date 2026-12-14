import test from 'node:test';
import assert from 'node:assert/strict';
import { archiveHealth } from '../lib/health.ts';

test('archive health reports the newest briefing and the signals snapshot date', () => {
  assert.deepEqual(archiveHealth([
    { date: '2026-12-04' },
    { date: '2026-12-12' },
    { date: '2026-12-08' },
  ], '2026-12-13'), {
    ok: true,
    newestBriefing: '2026-12-12',
    briefings: 3,
    signalsAsOf: '2026-12-13',
  });
});

test('archive health uses null when there are no dates yet', () => {
  assert.deepEqual(archiveHealth([], null), {
    ok: true,
    newestBriefing: null,
    briefings: 0,
    signalsAsOf: null,
  });
});
