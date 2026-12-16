import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';
import { documentedRoute } from './openapi-helper.mjs';

const { GET } = await loadRoute('app/api/health/route.ts');

test('openapi.yaml documents exactly the properties /api/health returns', async () => {
  const { queryParameters, responseProperties } = documentedRoute('/api/health');
  assert.deepEqual(queryParameters, []);

  const res = await GET(req('/api/health'));
  assert.equal(res.status, 200);
  const body = await res.json();

  // Sorted key equality checks both directions: a documented property the
  // route stops returning, and a returned property nobody documented.
  assert.deepEqual(Object.keys(body).sort(), [...responseProperties].sort());
});
