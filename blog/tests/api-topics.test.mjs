import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { blogRoot, loadRoute, req } from './route-helper.mjs';

const { GET, OPTIONS } = await loadRoute('app/api/topics/route.ts');
const topicsData = JSON.parse(
  fs.readFileSync(path.join(blogRoot, 'lib', 'topics.json'), 'utf8'),
);

test('returns one entry per topic in topics.json with the right fields', async () => {
  const res = await GET(req('/api/topics'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.topics));
  // Do not hard-code the count: it grows.
  assert.equal(body.topics.length, topicsData.topics.length);
  for (const topic of body.topics) {
    assert.equal(typeof topic.slug, 'string');
    assert.ok(topic.slug.length > 0);
    assert.equal(typeof topic.name, 'string');
    assert.ok(topic.name.length > 0);
    assert.equal(typeof topic.about, 'string');
    assert.ok(topic.about.length > 0);
    assert.equal(typeof topic.count, 'number');
    assert.ok(Number.isFinite(topic.count));
    assert.equal(typeof topic.newest, 'string');
    // items must NOT be present in the list endpoint.
    assert.equal(topic.items, undefined, `topic "${topic.slug}" should not include items`);
  }
  assert.equal(typeof body.license, 'string');
  assert.ok(body.license.length > 0);
});

test('returns CORS and cache headers', async () => {
  const res = await GET(req('/api/topics'));
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.ok(res.headers.get('cache-control'));
});

test('returns an empty list when topics.json is missing', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'topics-empty-'));
  const previousCwd = process.cwd();
  test.after(() => {
    process.chdir(previousCwd);
    fs.rmSync(root, { recursive: true, force: true });
  });
  fs.mkdirSync(path.join(root, 'lib'));
  // No topics.json at all.
  process.chdir(root);
  const res = await GET(req('/api/topics'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body.topics, []);
  assert.equal(typeof body.license, 'string');
});

test('OPTIONS returns 204', async () => {
  const res = await OPTIONS();
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.match(res.headers.get('access-control-allow-methods') ?? '', /GET/);
});
