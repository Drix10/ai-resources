import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/api/topics/[slug]/route.ts');

test('/api/topics/OpenAI returns the same items as /api/topics/openai', async () => {
  const lowerRes = await GET(req('/api/topics/openai'), { params: { slug: 'openai' } });
  assert.equal(lowerRes.status, 200);
  const lowerBody = await lowerRes.json();

  const upperRes = await GET(req('/api/topics/OpenAI'), { params: { slug: 'OpenAI' } });
  assert.equal(upperRes.status, 200);
  const upperBody = await upperRes.json();

  assert.deepEqual(upperBody, lowerBody);
});

test('/api/topics/UnknownTopic still returns 404', async () => {
  const res = await GET(req('/api/topics/UnknownTopic'), { params: { slug: 'UnknownTopic' } });
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.match(body.error, /Unknown topic "UnknownTopic"/);
});
