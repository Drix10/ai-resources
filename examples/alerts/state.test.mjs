import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { it } from 'node:test';
import { loadPreviousNames, runAlerts } from './post.mjs';

const webhookUrl = 'https://discord.com/api/webhooks/test/stub';

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'alerts-state-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return join(dir, 'state.json');
}

it('keeps the previous state when the response has no rising array', async (t) => {
  const statePath = await fixture(t);
  const original = '{"names":["Known"]}';
  await writeFile(statePath, original);

  for (const data of [{}, { rising: null }, { rising: 'unexpected' }]) {
    const fetchImpl = async (_, init) => {
      assert.equal(init, undefined, 'must not post a malformed response');
      return { ok: true, json: async () => data };
    };
    await assert.rejects(runAlerts({ statePath, webhookUrl, fetchImpl }), /rising.*array/i);
    assert.equal(await readFile(statePath, 'utf8'), original);
  }
});

it('retries only undelivered names after the second of three Discord posts fails', async (t) => {
  const statePath = await fixture(t);
  await writeFile(statePath, JSON.stringify({ names: ['Known', 'Gone'] }));
  // Two names fit in each Discord post. A known name in the middle needs no delivery.
  const names = ['A', 'B', 'C', 'Known', 'D', 'E', 'F'];
  const rising = names.map((name) => ({
    name, stories: 3, expected: 1, samples: [{ url: 'https://example.org/' + 'x'.repeat(750) }],
  }));
  const posts = [];
  const fetchImpl = async (_, init) => {
    if (!init) return { ok: true, json: async () => ({ rising }) };
    const payload = JSON.parse(init.body);
    assert.deepEqual(Object.keys(payload).sort(), ['allowed_mentions', 'content']);
    posts.push([...payload.content.matchAll(/Rising this week: (\w+) /g)].map((match) => match[1]));
    if (posts.length === 2) return { ok: false, status: 500, statusText: 'server error' };
    return { ok: true };
  };

  const run = () => runAlerts({ statePath, webhookUrl, fetchImpl });
  await assert.rejects(run(), /Webhook post failed: 500/);
  assert.deepEqual(posts, [['A', 'B'], ['C', 'D']]);
  assert.deepEqual(await loadPreviousNames(statePath), ['A', 'B', 'Known']);

  const retry = await run();
  assert.deepEqual(retry.fresh.map((item) => item.name), ['C', 'D', 'E', 'F']);
  assert.deepEqual(posts.slice(2), [['C', 'D'], ['E', 'F']]);
  assert.deepEqual(await loadPreviousNames(statePath), names);
  assert.equal((await run()).fresh.length, 0);
  assert.equal(posts.length, 4);
});

it('clears a previous snapshot when rising is a valid empty list', async (t) => {
  const statePath = await fixture(t);
  await writeFile(statePath, JSON.stringify({ names: ['Old'] }));
  const fetchImpl = async (_, init) => {
    assert.equal(init, undefined);
    return { ok: true, json: async () => ({ rising: [] }) };
  };
  await runAlerts({ statePath, webhookUrl, fetchImpl });
  assert.deepEqual(await loadPreviousNames(statePath), []);
});
