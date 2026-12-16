import fs from 'node:fs';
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

  const expectedRisingProps = schemaProps('RisingName').sort();
  const expectedSampleProps = schemaProps('SignalSample').sort();
  for (const item of body.rising) {
    assert.deepEqual(Object.keys(item).sort(), expectedRisingProps);
    for (const sample of item.samples) {
      assert.deepEqual(Object.keys(sample).sort(), expectedSampleProps);
    }
  }

  const expectedCoveredProps = schemaProps('CoveredName').sort();
  for (const item of body.mostCovered) {
    assert.deepEqual(Object.keys(item).sort(), expectedCoveredProps);
  }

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
