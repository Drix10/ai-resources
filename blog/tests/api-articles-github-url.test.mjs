import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRoute, req } from './route-helper.mjs';

const { articles } = JSON.parse(fs.readFileSync(new URL('../lib/articles-index.json', import.meta.url), 'utf8'));
const sample = articles.find((a) => a.category.includes(' '));
assert.ok(sample, 'expected at least one briefing in a category with spaces');

const barePath = `${sample.category}/${sample.filename}`;
const encodedPath = barePath.split('/').map(encodeURIComponent).join('/');
const githubUrl = `https://github.com/Drix10/ai-resources/blob/main/${encodedPath}`;
const rawUrl = `https://raw.githubusercontent.com/Drix10/ai-resources/main/${encodedPath}`;

const { GET } = await loadRoute('app/api/articles/route.ts');

test('accepts github.com blob links with and without a hash anchor and raw.githubusercontent.com links', async () => {
  const bareRes = await GET(req(`/api/articles?url=${encodeURIComponent(barePath)}`));
  assert.equal(bareRes.status, 200);
  const bareBody = await bareRes.json();
  assert.equal(bareBody.items.length, 1);

  for (const url of [githubUrl, `${githubUrl}#headline-anchor`, rawUrl]) {
    const res = await GET(req(`/api/articles?url=${encodeURIComponent(url)}`));
    assert.equal(res.status, 200, url);
    const body = await res.json();
    assert.deepEqual(body.items[0], bareBody.items[0], url);
  }
});

test('still returns 404 for an unknown GitHub briefing link', async () => {
  const unknown = 'https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-99999999.md';
  const res = await GET(req(`/api/articles?url=${encodeURIComponent(unknown)}`));
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error, 'Briefing not found');
  assert.deepEqual(body.items, []);
});

test('a GitHub link in a folder with commas ("Devs, Designers, DevRel") finds the same item as its slug', async () => {
  const comma = articles.find((a) => a.category.includes(','));
  assert.ok(comma, 'expected a briefing in a category with a comma');
  const link = `https://github.com/Drix10/ai-resources/blob/main/${encodeURIComponent(comma.category)}/${comma.filename}`;
  const res = await GET(req(`/api/articles?url=${encodeURIComponent(link)}`));
  assert.equal(res.status, 200, link);
  const bySlug = await (await GET(req(`/api/articles?slug=${encodeURIComponent(comma.slug)}`))).json();
  assert.deepEqual((await res.json()).items[0], bySlug.items[0]);
});
