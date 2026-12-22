import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const REQUEST_TIMEOUT_MS = 2_000;

test('starts index.js over stdio and lists the registered tools', { timeout: 5_000 }, async (t) => {
  const client = new Client({ name: 'stdio-smoke-test', version: '0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../index.js', import.meta.url))],
    env: { AI_RESOURCES_API_URL: 'http://127.0.0.1:1' },
  });

  const closed = new Promise((resolve) => {
    transport.onclose = resolve;
  });

  t.after(async () => {
    await client.close();
    // Failed initialization can start SDK cleanup before connect() rejects.
    await closed;
  }, { timeout: 4_500 });

  await client.connect(transport, { timeout: REQUEST_TIMEOUT_MS });
  const { tools, nextCursor } = await client.listTools(undefined, { timeout: REQUEST_TIMEOUT_MS });
  assert.equal(nextCursor, undefined, 'expected the complete tool list in one response');
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    'get_briefing',
    'latest',
    'latest_by_company',
    'list_categories',
    'search_briefings',
    'timeline',
    'topic',
    'trending',
    'weekly',
  ]);
});
