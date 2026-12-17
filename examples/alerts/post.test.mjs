import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  buildWebhookPayloads,
  findNewRising,
  formatRisingMessage,
  runAlerts,
} from './post.mjs';

describe('alerts post', () => {
  it('filters out names already seen in the previous run', () => {
    const rising = [
      { name: 'Nano Banana', stories: 9, expected: 1.2 },
      { name: 'Model X', stories: 5, expected: 0.8 },
    ];
    const fresh = findNewRising(rising, ['Model X']);
    assert.deepStrictEqual(fresh.map((x) => x.name), ['Nano Banana']);
  });

  it('formats the rising message with the first sample URL', () => {
    const msg = formatRisingMessage({
      name: 'Nano Banana',
      stories: 9,
      expected: 1.2,
      samples: [{ title: 'Launch post', url: 'https://blogs.drix10.com/nano-banana' }],
    });
    assert.strictEqual(
      msg,
      'Rising this week: Nano Banana (9 stories, expected 1.2)\nhttps://blogs.drix10.com/nano-banana',
    );
  });

  it('builds Slack or Discord payloads based on webhook host', () => {
    const items = [{ name: 'Nano Banana', stories: 9, expected: 1.2, samples: [] }];
    assert.deepStrictEqual(
      buildWebhookPayloads(items, 'https://hooks.slack.com/services/T00/B00/XXX'),
      [{ text: 'Rising this week: Nano Banana (9 stories, expected 1.2)' }],
    );
    assert.deepStrictEqual(
      buildWebhookPayloads(items, 'https://discord.com/api/webhooks/123/abc'),
      [{ content: 'Rising this week: Nano Banana (9 stories, expected 1.2)', allowed_mentions: { parse: [] } }],
    );
  });

  it('splits Discord alerts under its 2000-character limit and keeps every name', () => {
    // 20 rising names with a long sample link each is more than one Discord message
    const items = Array.from({ length: 20 }, (_, i) => ({
      name: `Model ${i}`,
      stories: 9,
      expected: 1.2,
      samples: [{ url: `https://x.com/someaccount/status/${'1'.repeat(60)}${i}` }],
    }));
    const payloads = buildWebhookPayloads(items, 'https://discord.com/api/webhooks/123/abc');
    assert.ok(payloads.length > 1, 'needs more than one message');
    for (const p of payloads) {
      assert.ok(p.content.length <= 2000, `message of ${p.content.length} characters`);
      assert.deepStrictEqual(p.allowed_mentions, { parse: [] });
    }
    const all = payloads.map((p) => p.content).join('\n\n');
    for (const item of items) assert.ok(all.includes(`Rising this week: ${item.name} (`), item.name);
    // Slack takes the same alerts as one message
    assert.strictEqual(buildWebhookPayloads(items, 'https://hooks.slack.com/services/T/B/X').length, 1);
  });

  it('cuts one message that alone is over the Discord limit', () => {
    const items = [{ name: 'x'.repeat(3000), stories: 1, expected: 0 }];
    const [payload] = buildWebhookPayloads(items, 'https://discord.com/api/webhooks/123/abc');
    assert.ok(payload.content.length <= 2000);
  });

  it('refuses to run without a webhook, so no name is marked as seen unposted', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'alerts-test-'));
    const statePath = join(dir, 'state.json');
    let fetched = 0;
    try {
      await assert.rejects(
        runAlerts({ statePath, webhookUrl: '', fetchImpl: async () => { fetched++; return { ok: true, json: async () => ({ rising: [] }) }; } }),
        /ALERT_WEBHOOK_URL is not set/,
      );
      assert.strictEqual(fetched, 0);
      await assert.rejects(readFile(statePath), { code: 'ENOENT' }, 'no state was written');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('keeps the old state when the webhook fails, so the names are tried again', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'alerts-test-'));
    const statePath = join(dir, 'state.json');
    const fetchImpl = async (url, init) => (init ? { ok: false, status: 500, statusText: 'boom' } : { ok: true, json: async () => ({ rising: [{ name: 'Nano Banana', stories: 9, expected: 1.2 }] }) });
    try {
      await assert.rejects(runAlerts({ statePath, webhookUrl: 'https://hooks.slack.com/services/T/B/X', fetchImpl }), /Webhook post failed: 500/);
      await assert.rejects(readFile(statePath), { code: 'ENOENT' });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('fetches signals, posts new items, and persists state', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'alerts-test-'));
    const statePath = join(dir, 'state.json');
    const posted = [];
    const fetchImpl = async (url, init) => {
      if (!init) {
        return {
          ok: true,
          json: async () => ({
            rising: [
              {
                name: 'Nano Banana',
                stories: 9,
                expected: 1.2,
                samples: [{ url: 'https://blogs.drix10.com/nano-banana' }],
              },
            ],
          }),
        };
      }
      posted.push({ url, body: JSON.parse(init.body) });
      return { ok: true };
    };

    try {
      const first = await runAlerts({
        statePath,
        webhookUrl: 'https://hooks.slack.com/services/T00/B00/XXX',
        fetchImpl,
      });
      assert.strictEqual(first.fresh.length, 1);
      assert.strictEqual(posted.length, 1);

      const second = await runAlerts({
        statePath,
        webhookUrl: 'https://hooks.slack.com/services/T00/B00/XXX',
        fetchImpl,
      });
      assert.strictEqual(second.fresh.length, 0);
      assert.strictEqual(posted.length, 1);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
