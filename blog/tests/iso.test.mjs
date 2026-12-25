import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRoute } from './route-helper.mjs';

const { signalRows } = await loadRoute('lib/iso.ts');

// The height of a box, read off its front face: bottom edge to top edge.
const height = (box) => {
  const ys = [...box.front.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map((m) => Number(m[1]));
  return ys.length ? ys[0] - ys[3] : 0;
};

test('one row per name with this week first, taller for more stories, flat for none', () => {
  const [opus, quiet] = signalRows([{ weeks: [1, 4, 2, 69] }, { weeks: [0, 0, 0, 5] }]);
  assert.deepEqual([opus.length, quiet.length], [4, 4]);
  assert.ok(height(opus[0]) > height(opus[2]) && height(opus[2]) > height(opus[1]) && height(opus[1]) > height(opus[3]));
  assert.ok(height(opus[0]) > height(quiet[0]));
  assert.equal(quiet[1].front, '');
  assert.ok(quiet[1].top, 'an empty week still shows its tile');
});

test('empty and all-zero weeks draw without breaking', () => {
  assert.deepEqual(signalRows([]), []);
  assert.ok(!JSON.stringify(signalRows([{ weeks: [0, 0, 0, 0] }, { weeks: [] }])).match(/NaN|null|Infinity/));
});
