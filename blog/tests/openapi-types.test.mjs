import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { parse } from 'yaml';
import { loadRoute, req } from './route-helper.mjs';

const spec = parse(fs.readFileSync(new URL('../../openapi.yaml', import.meta.url), 'utf8'));

// Only the vocabulary used by these two JSON responses.
function check(value, schema, at) {
  if (schema.$ref) schema = spec.components.schemas[schema.$ref.split('/').at(-1)];
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  const types = [schema.type].flat();
  assert.ok(types.includes(type) || (types.includes('integer') && Number.isInteger(value)),
    at + ' expected ' + types.join(' or ') + ', got ' + type);
  if (schema.enum) assert.ok(schema.enum.includes(value), at + ' enum');
  if (schema.minimum != null) assert.ok(value >= schema.minimum, at + ' minimum');
  if (schema.maximum != null) assert.ok(value <= schema.maximum, at + ' maximum');
  if (type === 'array') {
    if (schema.minItems != null) assert.ok(value.length >= schema.minItems, at + ' minItems');
    if (schema.maxItems != null) assert.ok(value.length <= schema.maxItems, at + ' maxItems');
    value.forEach((item, i) => check(item, schema.items, at + '[' + i + ']'));
  }
  if (type === 'object') {
    for (const key of schema.required ?? []) assert.ok(Object.hasOwn(value, key), at + '.' + key);
    for (const [key, item] of Object.entries(value)) check(item, schema.properties[key], at + '.' + key);
  }
}

async function route(name) {
  const url = '/api/' + name;
  const { GET } = await loadRoute('app' + url + '/route.ts');
  const { parameters, responses } = spec.paths[url].get;
  const param = key => parameters.find(p => p.name === key).schema;
  const { type, minimum, maximum } = param('limit');
  assert.deepEqual([type, minimum, maximum], ['integer', 1, 100], url + ' limit');
  assert.ok(responses[429], url + ' rate limit');
  async function get(query, status = 200) {
    const res = await GET(req(url + '?' + query));
    assert.equal(res.status, status, query);
    assert.ok(responses[status], url + ' missing response ' + status);
    if (status !== 200) return;
    const body = await res.json();
    check(body, responses[status].content['application/json'].schema, url);
    return body;
  }
  await get('limit=0', 400);
  return { get, param };
}

test('articles follow OpenAPI types, limits, statuses and the accepted sort orders', async t => {
  // A fixed pair makes ignoring the quickest alias observable even on a quiet day.
  const articles = [8, 2].map(minutes => ({
    title: 'Read ' + minutes, slug: 'notes/' + minutes, category: 'Notes', categorySlug: 'notes',
    date: '2026-12-12', description: 'Briefing [Original post](https://example.org/' + minutes + ')',
    items: ['Headline ' + minutes], readingTimeMinutes: minutes, filename: minutes + '.md',
  }));
  const index = new URL('../lib/articles-index.json', import.meta.url).href;
  const hook = registerHooks({
    load(url, context, next) {
      return url === index
        ? { format: 'json', source: JSON.stringify({ articles, categories: [] }), shortCircuit: true }
        : next(url, context);
    },
  });
  t.after(() => hook.deregister());
  const { get, param } = await route('articles');
  const { SORT_VALUES } = await loadRoute('lib/filters.ts');
  assert.deepEqual([...param('sort').enum].sort(), [...SORT_VALUES].sort());
  const result = await get('sort=quickest&limit=1&page=1');
  check(result.page, param('page'), 'page');
  check(result.limit, param('limit'), 'limit');
  assert.deepEqual(result.items.map(a => a.slug), ['notes/2']);
  await get('slug=notes/2');
  assert.equal((await get('limit=101')).limit, 100);
  await get('slug=notes/missing', 404);
});

test('signals follow OpenAPI types, stages, limits and statuses even without a daily build', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'openapi-types-'));
  const cwd = process.cwd();
  t.after(() => { process.chdir(cwd); fs.rmSync(root, { recursive: true, force: true }); });
  process.chdir(root);
  const { get } = await route('signals');
  assert.equal((await get('limit=1')).asOf, null);
  fs.mkdirSync('lib');
  const entry = { name: 'Example', stories: 3, weeks: [0, 1, 1, 3], categories: ['Notes'] };
  const rising = Array.from({ length: 101 }, (_, i) => ({
    ...entry, name: 'Example ' + i, stage: i ? 'rising' : 'new', expected: 1.5, accounts: 2, samples: [],
  }));
  rising[0].samples.push({ headline: 'Launch', category: 'Notes', date: '2026-12-12',
    url: 'https://example.org/story', briefing: 'https://example.org/notes' });
  fs.writeFileSync('lib/signals.json', JSON.stringify({
    asOf: '2026-12-12', stories: 303, rising, mostCovered: [entry],
  }));
  assert.equal((await get('limit=1')).rising.length, 1);
  assert.equal((await get('limit=101')).rising.length, 100);
});
