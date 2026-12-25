import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadRoute, req } from './route-helper.mjs';

const { GET: signalsGET } = await loadRoute('app/api/signals/route.ts');

// getSignals() reads lib/signals.json from the working directory, so a temp fixture
// keeps these assertions independent of the daily signal data.
async function withRising(count, run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'signals-limit-'));
  const previousCwd = process.cwd();
  try {
    fs.mkdirSync(path.join(root, 'lib'));
    const rising = Array.from({ length: count }, (_, i) => ({
      name: `Signal ${i + 1}`,
      stage: 'rising',
      stories: count - i,
      expected: 1,
      weeks: [0, 0, 0, count - i],
      accounts: 1,
      categories: [],
      samples: [],
    }));
    fs.writeFileSync(path.join(root, 'lib', 'signals.json'), JSON.stringify({
      asOf: '2026-12-20', stories: count, mostCovered: [],
      rising: [...rising, { ...rising[0], stories: null }], // the malformed one must be dropped
    }));
    process.chdir(root);
    return await run(rising);
  } finally {
    process.chdir(previousCwd);
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('signals rejects invalid limit values', async () => {
  for (const limit of ['-5', '0', '1e3', '2.9', 'abc']) {
    const res = await signalsGET(req(`/api/signals?limit=${encodeURIComponent(limit)}`));
    assert.equal(res.status, 400, `limit=${limit}`);
    const body = await res.json();
    assert.match(body.error, /limit must be a whole number of at least 1/);
  }
});

test('signals limit caps the rising names', async () => {
  await withRising(25, async (rising) => {
    const res = await signalsGET(req('/api/signals?limit=3'));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body.rising.map((s) => s.name), rising.slice(0, 3).map((s) => s.name));
  });
});

test('signals without a limit uses the default of 20', async () => {
  await withRising(25, async (rising) => {
    const res = await signalsGET(req('/api/signals'));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.rising.length, 20);
    assert.deepEqual(body.rising.map((s) => s.name), rising.slice(0, 20).map((s) => s.name));
  });
});

test('signals caps a limit above 100 instead of rejecting it, as /api/articles does', async () => {
  await withRising(125, async (rising) => {
    const res = await signalsGET(req('/api/signals?limit=500'));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.rising.length, 100);
    assert.deepEqual(body.rising.map((s) => s.name), rising.slice(0, 100).map((s) => s.name));
  });
});
