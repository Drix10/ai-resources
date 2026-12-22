import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadRoute, req } from './route-helper.mjs';

const { GET, OPTIONS } = await loadRoute('app/api/topics/[slug]/route.ts');

// getTopics() reads lib/topics.json from the working directory, so a temp fixture
// keeps these assertions independent of the daily topic data.
async function withTopics(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'api-topic-'));
  const previousCwd = process.cwd();
  const items = Array.from({ length: 25 }, (_, i) => ({
    date: '2026-12-20',
    title: `Briefing ${i + 1}`,
    category: 'AI Developer Tools',
    briefing: `https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-${300 - i}.md`,
  }));
  const topics = [
    { slug: 'openai', name: 'OpenAI', about: 'OpenAI and ChatGPT.', count: 2462, newest: '2026-12-20', items },
    { slug: 'mcp', name: 'MCP', about: 'The Model Context Protocol.', count: 3, newest: '2026-12-19', items: items.slice(0, 3) },
  ];
  try {
    fs.mkdirSync(path.join(root, 'lib'));
    fs.writeFileSync(path.join(root, 'lib', 'topics.json'), JSON.stringify({ topics, timeline: [] }));
    process.chdir(root);
    return await run(topics);
  } finally {
    process.chdir(previousCwd);
    fs.rmSync(root, { recursive: true, force: true });
  }
}

const get = (url, slug) => GET(req(url), { params: { slug } });

test('a known slug returns the topic and its briefings with absolute urls', async () => {
  await withTopics(async ([openai]) => {
    const res = await get('/api/topics/openai', 'openai');
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.slug, 'openai');
    assert.equal(body.name, 'OpenAI');
    assert.equal(body.about, openai.about);
    assert.equal(body.count, openai.count);
    assert.equal(body.newest, openai.newest);
    assert.match(body.license, /CC BY 4\.0/);
    // No limit means the default of 20, newest first as stored.
    assert.equal(body.items.length, 20);
    assert.deepEqual(body.items.map((i) => i.title), openai.items.slice(0, 20).map((i) => i.title));
    for (const item of body.items) {
      assert.match(item.url, /^https?:\/\//, `url is absolute: ${item.url}`);
      assert.equal(item.date, '2026-12-20');
      assert.equal(item.category, 'AI Developer Tools');
      assert.match(item.briefing, /^https:\/\/github\.com\//);
    }
  });
});

test('limit caps the briefings returned', async () => {
  await withTopics(async () => {
    const res = await get('/api/topics/openai?limit=2', 'openai');
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body.items.map((i) => i.title), ['Briefing 1', 'Briefing 2']);
  });
});

test('an unknown slug is a 404 listing the valid slugs', async () => {
  await withTopics(async () => {
    const res = await get('/api/topics/nope', 'nope');
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.match(body.error, /nope/);
    assert.deepEqual(body.topics, ['openai', 'mcp']);
  });
});

test('a bad limit is a 400', async () => {
  await withTopics(async () => {
    for (const limit of ['0', 'abc', '-1', '2.5']) {
      const res = await get(`/api/topics/openai?limit=${encodeURIComponent(limit)}`, 'openai');
      assert.equal(res.status, 400, `limit=${limit}`);
      const body = await res.json();
      assert.match(body.error, /limit must be a whole number of at least 1/);
    }
  });
});

test('OPTIONS is 204', async () => {
  const res = await OPTIONS();
  assert.equal(res.status, 204);
});
