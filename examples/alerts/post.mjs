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

export function buildWebhookPayload(items, webhookUrl = '') {
  const text = items.map(formatRisingMessage).join('\n\n');
  if (webhookUrl.includes('discord.com/api/webhooks') || webhookUrl.includes('discordapp.com/api/webhooks')) {
    return { content: text };
  }
  return { text };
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
  const res = await fetchImpl(signalsUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch signals: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  const rising = Array.isArray(data?.rising) ? data.rising : [];
  const previousNames = await loadPreviousNames(statePath);
  const fresh = findNewRising(rising, previousNames);

  if (fresh.length > 0 && webhookUrl) {
    const payload = buildWebhookPayload(fresh, webhookUrl);
    const postRes = await fetchImpl(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!postRes.ok) {
      throw new Error(`Webhook post failed: ${postRes.status} ${postRes.statusText}`);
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
