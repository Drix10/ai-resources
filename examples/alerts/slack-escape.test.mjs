import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildWebhookPayloads } from './post.mjs';

describe('Slack alert escaping', () => {
  it('escapes a name that would otherwise mention the channel or form a link', () => {
    const items = [{ name: '<!channel> & <https://x.y|z>', stories: 4, expected: 1.5 }];
    const [slack] = buildWebhookPayloads(items, 'https://hooks.slack.com/services/T00/B00/XXX');

    assert.strictEqual(
      slack.text,
      'Rising this week: &lt;!channel&gt; &amp; &lt;https://x.y|z&gt; (4 stories, expected 1.5)',
    );
  });

  it('leaves the Discord payload unchanged', () => {
    const items = [{ name: '<!channel> & <https://x.y|z>', stories: 4, expected: 1.5 }];
    const [discord] = buildWebhookPayloads(items, 'https://discord.com/api/webhooks/123/abc');

    assert.strictEqual(
      discord.content,
      'Rising this week: <!channel> & <https://x.y|z> (4 stories, expected 1.5)',
    );
    assert.deepStrictEqual(discord.allowed_mentions, { parse: [] });
  });
});
