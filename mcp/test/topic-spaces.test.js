import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../server.js';

for (const label of ['Mistral AI', '  Mistral\t AI ']) {
  test(`topic matches whitespace variants against ${JSON.stringify(label)}`, async (t) => {
    const fetchImpl = async (url) => {
      const path = new URL(url).pathname;
      if (path.endsWith('/topics/README.md')) return new Response(`[${label}](mistral.md)`);
      if (path.endsWith('/topics/mistral.md')) return new Response('# Mistral AI');
      return new Response(null, { status: 404 });
    };
    const server = createServer({ fetchImpl });
    const client = new Client({ name: 'test', version: '0' });
    const [a, b] = InMemoryTransport.createLinkedPair();
    t.after(() => client.close());
    await Promise.all([server.connect(a), client.connect(b)]);

    for (const name of ['Mistral  AI', 'Mistral\tAI', 'mistral ai']) {
      const result = await client.callTool({ name: 'topic', arguments: { name } });
      assert.equal(result.isError, undefined, name);
      assert.match(result.content[0].text, /# Mistral AI/);
      assert.match(result.content[0].text, /topics\/mistral\.md/);
    }
  });
}
