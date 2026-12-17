import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  buildWebhookPayload,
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
      buildWebhookPayload(items, 'https://hooks.slack.com/services/T00/B00/XXX'),
      { text: 'Rising this week: Nano Banana (9 stories, expected 1.2)' },
    );
    assert.deepStrictEqual(
      buildWebhookPayload(items, 'https://discord.com/api/webhooks/123/abc'),
      { content: 'Rising this week: Nano Banana (9 stories, expected 1.2)' },
    );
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
