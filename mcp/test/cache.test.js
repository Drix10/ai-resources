import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, cacheTtlMs } from '../server.js';

const ITEM = {
  title: 'Claude 9 released',
  url: 'https://example.test/articles/ai-developer-tools/claude-9-released-1',
  slug: 'ai-developer-tools/claude-9-released-1',
  category: 'AI Developer Tools',
  categorySlug: 'ai-developer-tools',
  date: '2026-10-28',
  description: 'Anthropic ships Claude 9.',
  headlines: ['Claude 9 released'],
  sources: [],
};
const OK = { items: [ITEM], total: 1 };

// Each entry of `replies` is a function of the call number returning a Response, or a Response; the last one repeats.
async function setup({ replies = [], cacheTtl, ttlSeconds } = {}) {
  let clock = 1_000_000;
  const sleeps = [];
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    const r = replies[Math.min(calls.length - 1, replies.length - 1)];
    if (r instanceof Error) throw r;
    return typeof r === 'function' ? r() : r;
  };
  const server = createServer({
    base: 'https://example.test/',
    fetchImpl,
    cacheTtl: cacheTtl ?? cacheTtlMs(ttlSeconds),
    now: () => clock,
    sleep: async (ms) => { sleeps.push(ms); },
  });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  const call = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args });
    return { ...r, text: r.content.map((c) => c.text).join('\n') };
  };
  return { call, calls, sleeps, advance: (ms) => { clock += ms; } };
}

const json = (status, body, headers = {}) => () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

test('a repeated call within the TTL is served from the cache', async () => {
  const t = await setup({ replies: [json(200, OK)], cacheTtl: 300_000 });
  await t.call('latest', { category: 'ai-developer-tools' });
  const r = await t.call('latest', { category: 'ai-developer-tools' });
  assert.equal(t.calls.length, 1);
  assert.match(r.text, /1 of 1 briefings/);
});

test('a different request URL is not a cache hit', async () => {
  const t = await setup({ replies: [json(200, OK)], cacheTtl: 300_000 });
  await t.call('latest', { limit: 5 });
  await t.call('latest', { limit: 6 });
  assert.equal(t.calls.length, 2);
});

test('a cached response expires after the TTL', async () => {
  const t = await setup({ replies: [json(200, OK)], ttlSeconds: '60' });
  await t.call('latest');
  t.advance(59_000);
  await t.call('latest');
  assert.equal(t.calls.length, 1);
  t.advance(2_000);
  await t.call('latest');
  assert.equal(t.calls.length, 2);
});

test('TTL 0 disables the cache', async () => {
  const t = await setup({ replies: [json(200, OK)], ttlSeconds: '0' });
  await t.call('latest');
  await t.call('latest');
  assert.equal(t.calls.length, 2);
  assert.equal(cacheTtlMs('0'), 0);
  assert.equal(cacheTtlMs(undefined), 300_000);
  assert.equal(cacheTtlMs('abc'), 300_000);
});

test('errors are not cached', async () => {
  const t = await setup({ replies: [json(404, { error: 'nope' }), json(200, OK)], cacheTtl: 300_000 });
  const first = await t.call('latest');
  assert.equal(first.isError, true);
  const second = await t.call('latest');
  assert.equal(second.isError, undefined);
  assert.match(second.text, /1 of 1 briefings/);
  assert.equal(t.calls.length, 2);
});

test('a 503 is retried and the retry succeeds', async () => {
  const t = await setup({ replies: [json(503, { error: 'busy' }), json(200, OK)], cacheTtl: 0 });
  const r = await t.call('latest');
  assert.equal(r.isError, undefined);
  assert.match(r.text, /1 of 1 briefings/);
  assert.equal(t.calls.length, 2);
  assert.deepEqual(t.sleeps, [500]);
});

test('a network error is retried, honouring Retry-After capped at 3 seconds', async () => {
  const t = await setup({ replies: [new TypeError('fetch failed'), json(429, { error: 'slow down' }, { 'Retry-After': '10' }), json(200, OK)], cacheTtl: 0 });
  const r = await t.call('latest');
  assert.match(r.text, /1 of 1 briefings/);
  assert.equal(t.calls.length, 3);
  assert.deepEqual(t.sleeps, [500, 3000]);
});

test('giving up after the last retry returns the existing error message', async () => {
  const t = await setup({ replies: [json(500, { error: 'database down' })], cacheTtl: 300_000 });
  const r = await t.call('latest');
  assert.equal(r.isError, true);
  assert.match(r.text, /ai-resources: database down/);
  assert.equal(t.calls.length, 3);
  assert.deepEqual(t.sleeps, [500, 1000]);
});

test('giving up after repeated network errors returns the network error', async () => {
  const t = await setup({ replies: [new Error('offline')], cacheTtl: 0 });
  const r = await t.call('latest');
  assert.equal(r.isError, true);
  assert.match(r.text, /ai-resources: offline/);
  assert.equal(t.calls.length, 3);
});

test('other 4xx responses are not retried', async () => {
  const t = await setup({ replies: [json(400, { error: 'bad request' })], cacheTtl: 0 });
  const r = await t.call('latest');
  assert.equal(r.isError, true);
  assert.equal(t.calls.length, 1);
  assert.deepEqual(t.sleeps, []);
});
