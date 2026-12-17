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

// The webhook bodies for these items: one for Slack, one or more for Discord (split between names so no message
// passes its limit; a single message that is too long is cut). Discord gets no mentions, whatever a name says.
export function buildWebhookPayloads(items, webhookUrl = '') {
  const messages = items.map(formatRisingMessage);
  if (!/(discord|discordapp)\.com\/api\/webhooks/.test(webhookUrl)) return [{ text: messages.join('\n\n') }];
  const chunks = [];
  for (const message of messages) {
    const last = chunks.length - 1;
    if (last >= 0 && chunks[last].length + 2 + message.length <= DISCORD_LIMIT) chunks[last] += `\n\n${message}`;
    else chunks.push(message.slice(0, DISCORD_LIMIT));
  }
  return chunks.map((content) => ({ content, allowed_mentions: { parse: [] } }));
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
  const rising = Array.isArray(data?.rising) ? data.rising : [];
  const previousNames = await loadPreviousNames(statePath);
  const fresh = findNewRising(rising, previousNames);

  if (fresh.length > 0) {
    for (const payload of buildWebhookPayloads(fresh, webhookUrl)) {
      const postRes = await fetchImpl(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!postRes.ok) {
        throw new Error(`Webhook post failed: ${postRes.status} ${postRes.statusText}`);
      }
    }
  }

  const nextNames = rising.map((item) => item?.name).filter(Boolean);
  await writeFile(statePath, `${JSON.stringify({ names: nextNames }, null, 2)}\n`, 'utf8');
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
