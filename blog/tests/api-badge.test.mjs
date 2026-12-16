import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { blogRoot, loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/api/badge/[name]/route.ts');
const signalsData = JSON.parse(
  fs.readFileSync(path.join(blogRoot, 'lib', 'signals.json'), 'utf8'),
);

test('returns an SVG badge for a rising name', async () => {
  const rising = signalsData.rising[0];
  if (!rising) return;
  const res = await GET(req(`/api/badge/${encodeURIComponent(rising.name)}`), {
    params: { name: rising.name },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  assert.match(res.headers.get('cache-control') ?? '', /max-age=600/);
  const svg = await res.text();
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes(rising.name));
  assert.ok(svg.includes(`${rising.stories} `));
});

test('returns an SVG badge for a most-covered name', async () => {
  const risingNames = new Set(signalsData.rising.map((r) => r.name.toLowerCase()));
  const covered = signalsData.mostCovered.find(
    (m) => !risingNames.has(m.name.toLowerCase()),
  );
  if (!covered) return;
  const res = await GET(req(`/api/badge/${encodeURIComponent(covered.name)}`), {
    params: { name: covered.name },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  const svg = await res.text();
  assert.ok(svg.includes(covered.name));
  assert.ok(svg.includes(`${covered.stories} `));
});

test('returns "no data" SVG badge for an unknown name', async () => {
  const res = await GET(req('/api/badge/NotARealModel999'), {
    params: { name: 'NotARealModel999' },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  const svg = await res.text();
  assert.ok(svg.includes('NotARealModel999'));
  assert.ok(svg.includes('no data'));
});

test('escapes <script> in the name parameter', async () => {
  const payload = '<script>alert(1)</script>';
  const res = await GET(req(`/api/badge/${encodeURIComponent(payload)}`), {
    params: { name: payload },
  });
  assert.equal(res.status, 200);
  const svg = await res.text();
  assert.equal(svg.includes('<script>'), false);
  assert.ok(svg.includes('&lt;script&gt;'));
});

test('returns 400 when name exceeds 40 characters', async () => {
  const longName = 'a'.repeat(41);
  const res = await GET(req(`/api/badge/${longName}`), {
    params: { name: longName },
  });
  assert.equal(res.status, 400);
});

test('a name containing a percent sign is used as given: Next.js has already decoded the segment', async () => {
  // "/api/badge/100%25" reaches the handler as "100%"; decoding again would throw, and "%41" would become "A".
  for (const name of ['100%', '%41']) {
    const res = await GET(req('/api/badge/x'), { params: { name } });
    assert.equal(res.status, 200, name);
    const svg = await res.text();
    assert.ok(svg.includes(`aria-label="${name}: no data"`), name);
  }
});

test('rising and most-covered names get their own colour and wording from a fixed day', async (t) => {
  // getSignals() reads lib/signals.json from the working directory: a temp one gives a day with known entries.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'badge-signals-'));
  const previousCwd = process.cwd();
  t.after(() => {
    process.chdir(previousCwd);
    fs.rmSync(root, { recursive: true, force: true });
  });
  fs.mkdirSync(path.join(root, 'lib'));
  const sample = { headline: 'h', date: '2026-12-14', category: 'AI Developer Tools', url: 'https://x.com/a/status/1', briefing: 'https://github.com/x' };
  fs.writeFileSync(path.join(root, 'lib', 'signals.json'), JSON.stringify({
    asOf: '2026-12-14',
    stories: 100,
    rising: [{ name: 'Nano Banana', stage: 'rising', stories: 9, expected: 1.2, weeks: [1, 1, 2, 9], accounts: 4, categories: ['AI Developer Tools'], samples: [sample] }],
    mostCovered: [{ name: 'Claude', stories: 30, weeks: [20, 25, 28, 30], categories: ['AI Developer Tools'] }, { name: 'Solo', stories: 1, weeks: [0, 0, 0, 1], categories: [] }],
  }));
  process.chdir(root);

  const badge = async (name) => (await (await GET(req('/api/badge/x'), { params: { name } })).text());
  const rising = await badge('nano banana');
  assert.ok(rising.includes('Nano Banana: 9 stories/wk') && rising.includes('#0e8a16'), 'rising: matched case-insensitively, shown under its own name, green');
  const covered = await badge('Claude');
  assert.ok(covered.includes('Claude: 30 stories/wk') && covered.includes('#007ec6'), 'most covered: blue');
  assert.ok((await badge('Solo')).includes('1 story/wk'), 'singular');
  const unknown = await badge('Nobody');
  assert.ok(unknown.includes('no data') && unknown.includes('#9f9f9f'), 'unknown: grey');
});
