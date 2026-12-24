import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, DATA_LINE } from '../server.js';

async function list(t, name, args, counts) {
  const fetchImpl = async () => new Response(JSON.stringify({ items: [], ...counts }), {
    headers: { 'Content-Type': 'application/json' },
  });
  const server = createServer({ base: 'https://example.test', fetchImpl });
  const client = new Client({ name: 'test', version: '0' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  t.after(() => client.close());
  await Promise.all([server.connect(a), client.connect(b)]);
  const result = await client.callTool({ name, arguments: args });
  assert.equal(result.isError, undefined);
  const text = result.content[0].text;
  assert.match(text, /\nSource: https:\/\/example\.test/);
  assert.ok(text.endsWith(DATA_LINE));
  return text.split('\n')[0];
}

test('search reports a page past the end even if the response omits the requested page', async (t) => {
  const line = await list(t, 'search_briefings', { query: 'openai', limit: 100, page: 1000 }, { total: 182, totalPages: 2 });
  assert.equal(line, 'Page 1000 is past the end: 182 briefings in 2 pages.');
});

test('a valid category with one match needs a page correction, not a category hint', async (t) => {
  const line = await list(t, 'latest', { category: 'models', page: 2 }, { page: 2, total: 1, totalPages: 1 });
  assert.equal(line, 'Page 2 is past the end: 1 briefing in 1 page.');
});

test('company results use the returned page without guessing a missing page count', async (t) => {
  const line = await list(t, 'latest_by_company', { company: 'OpenAI', page: 5 }, { page: 4, total: 3 });
  assert.equal(line, 'Page 4 is past the end: 3 briefings.');
});

test('company coverage can be empty even on a later page', async (t) => {
  const line = await list(t, 'latest_by_company', { company: 'Nobody Labs', page: 3 }, { page: 3, total: 0, totalPages: 1 });
  assert.equal(line, 'No briefings found.');
});

test('an empty category still suggests checking its slug', async (t) => {
  const line = await list(t, 'latest', { category: 'typo' }, { total: 0 });
  assert.equal(line, 'No briefings found. Check the category name or slug with list_categories.');
});
