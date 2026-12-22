import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/api/timeline/route.ts');
// Through the same loader, so the helper's own extensionless imports resolve.
const { apiReleases } = await loadRoute('lib/timeline-api.ts');

// A fixed list, not the live topics file: the file moves every day and a month filter against it would go empty.
const item = (date, title, category = 'AI Developer Tools') => ({
  date,
  title,
  category,
  briefing: 'https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-100.md',
});
const fixture = [item('2026-01-05', 'A'), item('2026-02-10', 'B'), item('2026-02-20', 'C'), item('2026-03-01', 'D'), item('', 'undated')];

test('releases come newest first, with an absolute url, and an undated entry is dropped', () => {
  const out = apiReleases(fixture);
  assert.deepEqual(out.map((r) => r.title), ['D', 'C', 'B', 'A']);
  assert.match(out[0].url, /^https:\/\/[^/]+\//);
  assert.equal(out[0].date, '2026-03-01');
  assert.equal(out[0].category, 'AI Developer Tools');
});

test('month keeps one month, and a month with no releases is an empty list', () => {
  assert.deepEqual(apiReleases(fixture, { month: '2026-02' }).map((r) => r.title), ['C', 'B']);
  assert.deepEqual(apiReleases(fixture, { month: '2026-04' }), []);
});

test('limit caps the list', () => {
  assert.equal(apiReleases(fixture, { limit: 2 }).length, 2);
  assert.deepEqual(apiReleases(fixture, { limit: 2 }).map((r) => r.title), ['D', 'C']);
});

test('the endpoint answers with the documented shape', async () => {
  const res = await GET(req('', '/api/timeline'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(Array.isArray(body.releases));
  assert.ok(body.releases.length <= 50, `${body.releases.length} releases is more than the default 50`);
  assert.ok(body.total >= body.releases.length);
  assert.match(body.license, /CC BY 4\.0/);
  assert.match(res.headers.get('cache-control') || '', /max-age=600/);
});

test('a malformed month or limit is a 400', async () => {
  for (const qs of ['?month=2026-13', '?month=2026-1', '?month=March', '?limit=abc', '?limit=0', '?limit=201', '?limit=0x10', '?limit=1e2']) {
    const res = await GET(req(qs, '/api/timeline'));
    assert.equal(res.status, 400, qs);
    assert.ok((await res.json()).error, qs);
  }
});

test('a briefing the blog does not have keeps its GitHub link as the url', () => {
  const unknown = 'https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-99999.md';
  const [out] = apiReleases([{ date: '2026-03-02', title: 'E', category: 'AI Developer Tools', briefing: unknown }]);
  assert.equal(out.url, unknown);
});
