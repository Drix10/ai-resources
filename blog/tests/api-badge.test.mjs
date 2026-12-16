import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { blogRoot, loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/api/badge/[name]/route.ts');
const signalsData = JSON.parse(
  fs.readFileSync(path.join(blogRoot, 'lib', 'signals.json'), 'utf8'),
);

test('returns an SVG badge for a rising name', async () => {
  const rising = signalsData.rising[0];
  if (!rising) return;
  const res = await GET(req(`/api/badge/${encodeURIComponent(rising.name)}`), {
    params: { name: rising.name },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  assert.match(res.headers.get('cache-control') ?? '', /max-age=600/);
  const svg = await res.text();
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes(rising.name));
  assert.ok(svg.includes(`${rising.stories} `));
});

test('returns an SVG badge for a most-covered name', async () => {
  const risingNames = new Set(signalsData.rising.map((r) => r.name.toLowerCase()));
  const covered = signalsData.mostCovered.find(
    (m) => !risingNames.has(m.name.toLowerCase()),
  );
  if (!covered) return;
  const res = await GET(req(`/api/badge/${encodeURIComponent(covered.name)}`), {
    params: { name: covered.name },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  const svg = await res.text();
  assert.ok(svg.includes(covered.name));
  assert.ok(svg.includes(`${covered.stories} `));
});

test('returns "no data" SVG badge for an unknown name', async () => {
  const res = await GET(req('/api/badge/NotARealModel999'), {
    params: { name: 'NotARealModel999' },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  const svg = await res.text();
  assert.ok(svg.includes('NotARealModel999'));
  assert.ok(svg.includes('no data'));
});

test('escapes <script> in the name parameter', async () => {
  const payload = '<script>alert(1)</script>';
  const res = await GET(req(`/api/badge/${encodeURIComponent(payload)}`), {
    params: { name: payload },
  });
  assert.equal(res.status, 200);
  const svg = await res.text();
  assert.equal(svg.includes('<script>'), false);
  assert.ok(svg.includes('&lt;script&gt;'));
});

test('returns 400 when name exceeds 40 characters', async () => {
  const longName = 'a'.repeat(41);
  const res = await GET(req(`/api/badge/${longName}`), {
    params: { name: longName },
  });
  assert.equal(res.status, 400);
});
