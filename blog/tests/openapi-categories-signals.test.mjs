import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { loadRoute, req } from './route-helper.mjs';
import { documentedRoute } from './openapi-helper.mjs';

const specPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'openapi.yaml',
);
const spec = parse(fs.readFileSync(specPath, 'utf8'));

function schemaProps(schemaName) {
  return Object.keys(spec.components?.schemas?.[schemaName]?.properties ?? {});
}

// Every rising name, sample and most-covered name in a /api/signals body has exactly the documented keys.
// Returns how many entries it compared, so a caller can tell a real comparison from an empty day.
function assertNestedShapes(body) {
  const expectedRisingProps = schemaProps('RisingName').sort();
  const expectedSampleProps = schemaProps('SignalSample').sort();
  const expectedCoveredProps = schemaProps('CoveredName').sort();
  let compared = 0;
  for (const item of body.rising) {
    assert.deepEqual(Object.keys(item).sort(), expectedRisingProps);
    compared++;
    for (const sample of item.samples) {
      assert.deepEqual(Object.keys(sample).sort(), expectedSampleProps);
      compared++;
    }
  }
  for (const item of body.mostCovered) {
    assert.deepEqual(Object.keys(item).sort(), expectedCoveredProps);
    compared++;
  }
  return compared;
}

const { GET: getCategories } = await loadRoute('app/api/categories/route.ts');
const { GET: getSignals } = await loadRoute('app/api/signals/route.ts');

test('openapi.yaml matches /api/categories top-level and item properties', async () => {
  const { queryParameters, responseProperties } = documentedRoute('/api/categories');
  assert.deepEqual(queryParameters, []);

  const res = await getCategories(req('/api/categories'));
  assert.equal(res.status, 200);
  const body = await res.json();

  assert.deepEqual(Object.keys(body).sort(), [...responseProperties].sort());
  assert.ok(Array.isArray(body.items) && body.items.length > 0);

  const expectedItemProps = schemaProps('Category').sort();
  for (const item of body.items) {
    assert.deepEqual(Object.keys(item).sort(), expectedItemProps);
  }
});

test('openapi.yaml matches /api/signals parameters, top-level, rising, and mostCovered properties', async () => {
  const { queryParameters, responseProperties } = documentedRoute('/api/signals');
  assert.deepEqual([...queryParameters].sort(), ['category', 'limit']);

  const res = await getSignals(req('/api/signals'));
  assert.equal(res.status, 200);
  const body = await res.json();

  assert.deepEqual(Object.keys(body).sort(), [...responseProperties].sort());

  assertNestedShapes(body); // may compare nothing on a quiet day; the fixture test below always does

  // Verify documented query parameters are accepted (200)
  const catRes = await getCategories(req('/api/categories'));
  const catBody = await catRes.json();
  const firstSlug = catBody.items[0].slug;

  const filteredRes = await getSignals(
    req(`/api/signals?category=${encodeURIComponent(firstSlug)}&limit=5`),
  );
  assert.equal(filteredRes.status, 200);
  const filteredBody = await filteredRes.json();
  assert.deepEqual(Object.keys(filteredBody).sort(), [...responseProperties].sort());
  assert.ok(filteredBody.rising.length <= 5);
});

test('the nested /api/signals schemas are compared against a fixed day, whatever the live data holds', async (t) => {
  // getSignals() reads lib/signals.json from the working directory: a temp one gives a day with known entries.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'openapi-signals-'));
  const previousCwd = process.cwd();
  t.after(() => {
    process.chdir(previousCwd);
    fs.rmSync(root, { recursive: true, force: true });
  });
  fs.mkdirSync(path.join(root, 'lib'));
  const sample = { headline: 'Nano Banana 2 ships', date: '2026-12-14', category: 'AI Developer Tools', url: 'https://x.com/a/status/1', briefing: 'https://github.com/Drix10/ai-resources/blob/main/x.md' };
  fs.writeFileSync(path.join(root, 'lib', 'signals.json'), JSON.stringify({
    asOf: '2026-12-14',
    stories: 100,
    rising: [{ name: 'Nano Banana', stage: 'rising', stories: 9, expected: 1.2, weeks: [1, 1, 2, 9], accounts: 4, categories: ['AI Developer Tools'], samples: [sample] }],
    mostCovered: [{ name: 'Claude', stories: 30, weeks: [20, 25, 28, 30], categories: ['AI Developer Tools'] }],
  }));
  process.chdir(root);

  const res = await getSignals(req('/api/signals'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(assertNestedShapes(body), 3, 'one rising name, its sample and one most-covered name were compared');
});
