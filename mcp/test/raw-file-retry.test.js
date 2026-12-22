import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../server.js';

async function setup({ replies = [], cacheTtl = 300_000 } = {}) {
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
    cacheTtl,
    sleep: async (ms) => { sleeps.push(ms); },
  });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  const call = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args });
    return { ...r, text: r.content.map((c) => c.text).join('\n') };
  };
  return { call, calls, sleeps };
}

const md = (status, body) => () => new Response(body, { status, headers: { 'Content-Type': 'text/markdown' } });

test('topic retries a 503 raw file fetch once and caches the successful result', async () => {
  const t = await setup({ replies: [md(503, 'busy'), md(200, '# Claude\n\nRecent briefings.')] });
  const first = await t.call('topic', { name: 'claude' });
  assert.equal(first.isError, undefined);
  assert.match(first.text, /Recent briefings\./);
  assert.equal(t.calls.length, 2);
  assert.deepEqual(t.sleeps, [500]);

  const second = await t.call('topic', { name: 'claude' });
  assert.equal(second.isError, undefined);
  assert.match(second.text, /Recent briefings\./);
  assert.equal(t.calls.length, 2);
});

test('topic does not retry a 404 raw file fetch', async () => {
  const t = await setup({ replies: [md(404, 'missing')], cacheTtl: 0 });
  const res = await t.call('topic', { name: 'nonexistent-topic' });
  assert.equal(res.isError, true);
  assert.equal(t.calls.filter((u) => u.endsWith('/nonexistent-topic.md')).length, 1);
  assert.deepEqual(t.sleeps, []);
});
