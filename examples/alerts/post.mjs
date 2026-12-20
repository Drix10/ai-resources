import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const DEFAULT_SIGNALS_URL = 'https://blogs.drix10.com/api/signals';

export function findNewRising(rising, previousNames) {
  const seen = new Set(previousNames);
  return (rising ?? []).filter((item) => item?.name && !seen.has(item.name));
}

export function formatRisingMessage(item) {
  const expected = Number.isFinite(item.expected) ? item.expected.toFixed(1) : String(item.expected ?? 0);
  const headline = `Rising this week: ${item.name} (${item.stories} stories, expected ${expected})`;
  const sampleUrl = item.samples?.[0]?.url;
  return sampleUrl ? `${headline}\n${sampleUrl}` : headline;
}

const DISCORD_LIMIT = 1900; // Discord rejects a message over 2000 characters; leave room

// Slack reads text as mrkdwn, so a name can become a mention or a link. Escape the three
// characters Slack documents before the text reaches the webhook.
const escapeSlackText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// The webhook bodies for these items: one for Slack, one or more for Discord (split between names so no message
// passes its limit; a single message that is too long is cut). Discord gets no mentions, whatever a name says.
export function buildWebhookPayloads(items, webhookUrl = '') {
  return webhookBatches(items, webhookUrl).map(({ payload }) => payload);
}

// Keep each chunk's names alongside the payload, even when a long message is truncated.
function webhookBatches(items, webhookUrl) {
  if (!/(discord|discordapp)\.com\/api\/webhooks/.test(webhookUrl)) {
    return [{ payload: { text: items.map(formatRisingMessage).map(escapeSlackText).join('\n\n') }, names: items.map((item) => item.name) }];
  }
  const chunks = [];
  for (const item of items) {
    const message = formatRisingMessage(item);
    const last = chunks.at(-1);
    if (last && last.payload.content.length + 2 + message.length <= DISCORD_LIMIT) {
      last.payload.content += `\n\n${message}`;
      last.names.push(item.name);
    } else {
      const payload = { content: message.slice(0, DISCORD_LIMIT), allowed_mentions: { parse: [] } };
      chunks.push({ payload, names: [item.name] });
    }
  }
  return chunks;
}

export async function loadPreviousNames(statePath) {
  try {
    const raw = await readFile(statePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : (parsed.names ?? []);
  } catch (err) {
    if (err?.code === 'ENOENT') return [];
    throw err;
  }
}

export async function runAlerts({
  signalsUrl = DEFAULT_SIGNALS_URL,
  statePath = process.env.STATE_PATH || '.rising-alerts-state.json',
  webhookUrl = process.env.ALERT_WEBHOOK_URL || '',
  fetchImpl = fetch,
} = {}) {
  // Without a webhook the names would be marked as seen and never alerted once the secret is added.
  if (!webhookUrl) throw new Error('ALERT_WEBHOOK_URL is not set: add it as a repository secret (see the README).');
  const res = await fetchImpl(signalsUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch signals: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  if (!Array.isArray(data?.rising)) throw new Error('Expected rising to be an array in the signals response.');
  const rising = data.rising;
  const previousNames = await loadPreviousNames(statePath);
  const fresh = findNewRising(rising, previousNames);
  const currentNames = rising.map((item) => item?.name).filter(Boolean);
  const save = (names) => writeFile(statePath, `${JSON.stringify({ names }, null, 2)}\n`, 'utf8');

  if (fresh.length === 0) {
    await save(currentNames);
  } else {
    const delivered = new Set(previousNames);
    for (const { payload, names } of webhookBatches(fresh, webhookUrl)) {
      const postRes = await fetchImpl(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!postRes.ok) {
        throw new Error(`Webhook post failed: ${postRes.status} ${postRes.statusText}`);
      }
      for (const name of names) delivered.add(name);
      await save(currentNames.filter((name) => delivered.has(name)));
    }
  }

  return { fresh, totalRising: rising.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runAlerts()
    .then(({ fresh, totalRising }) => {
      console.log(`Checked ${totalRising} rising signals; ${fresh.length} new.`);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
