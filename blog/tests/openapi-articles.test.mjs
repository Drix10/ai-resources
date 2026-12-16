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

const { GET: getArticles } = await loadRoute('app/api/articles/route.ts');

test('openapi.yaml documents every /api/articles query parameter and accepts each', async () => {
  const { queryParameters, responseProperties } = documentedRoute('/api/articles');
  const operation = spec.paths['/api/articles'].get;
  const paramMap = new Map(operation.parameters.map((p) => [p.name, p]));

  // Verify default list response matches ArticlePage and Article summary schemas
  const listRes = await getArticles(req('/api/articles'));
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.deepEqual(Object.keys(listBody).sort(), [...responseProperties].sort());
  assert.ok(Array.isArray(listBody.items) && listBody.items.length > 0);

  const summaryProps = schemaProps('Article').filter((k) => k !== 'content').sort();
  const fullProps = schemaProps('Article').sort();
  const sourceProps = schemaProps('Source').sort();

  const firstItem = listBody.items[0];
  assert.deepEqual(Object.keys(firstItem).sort(), summaryProps);
  if (firstItem.sources.length > 0) {
    assert.deepEqual(Object.keys(firstItem.sources[0]).sort(), sourceProps);
  }

  // Test every documented query parameter individually with a valid example value
  for (const name of queryParameters) {
    const param = paramMap.get(name);
    let value = param?.example;
    if (name === 'slug') value = firstItem.slug;
    if (name === 'category') value = firstItem.categorySlug;
    assert.ok(value !== undefined, `missing example value for documented parameter ${name}`);

    const res = await getArticles(
      req(`/api/articles?${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`),
    );
    assert.equal(res.status, 200, `expected 200 for ?${name}=${value}`);
    const body = await res.json();
    assert.deepEqual(Object.keys(body).sort(), [...responseProperties].sort());

    if (name === 'slug') {
      assert.equal(body.items.length, 1);
      assert.deepEqual(Object.keys(body.items[0]).sort(), fullProps);
    }
  }
});
