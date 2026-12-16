import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { loadRoute, req } from './route-helper.mjs';
import { documentedRoute } from './openapi-helper.mjs';

const spec = parse(fs.readFileSync(new URL('../../openapi.yaml', import.meta.url), 'utf8'));
const indexUrl = new URL('../lib/articles-index.json', import.meta.url).href;
const keys = (value) => Object.keys(value).sort();
const schemaProps = (name) => keys(spec.components.schemas[name].properties);

test('GET /api/articles applies every documented query and matches the OpenAPI response', async (t) => {
  // Exercise the real route with small, fixed archive inputs, not daily digests.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'openapi-articles-'));
  const previousCwd = process.cwd();
  t.after(() => {
    process.chdir(previousCwd);
    fs.rmSync(root, { recursive: true, force: true });
  });

  const categories = [
    { name: 'Research', slug: 'research' },
    { name: 'Notes', slug: 'notes' },
  ];
  const makeArticle = (name, category, date, readingTimeMinutes, handle) => {
    const filename = name + '.md';
    const folder = path.join(root, 'content', category.name);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, filename),
      '# ' + name + '\n\n[Example source](https://x.com/' + handle + '/status/1)\n');
    return {
      slug: category.slug + '/' + name.toLowerCase(),
      category: category.name,
      categorySlug: category.slug,
      filename,
      title: name,
      description: 'Example briefing',
      searchKeywords: name.toLowerCase(),
      date,
      readingTimeMinutes,
    };
  };
  // Newest-first, like the generated index, but intentionally not quickest-first.
  const articles = [
    makeArticle('Zeta', categories[0], '2026-12-12', 8, 'zetaexample'),
    makeArticle('Amber', categories[1], '2026-12-10', 3, 'amberexample'),
    makeArticle('Moss', categories[0], '2026-12-08', 1, 'mossexample'),
  ];
  const [zeta, amber, moss] = articles.map(({ slug }) => slug);
  const hook = registerHooks({
    load(url, context, nextLoad) {
      return url === indexUrl
        ? { format: 'json', source: JSON.stringify({ articles, categories }), shortCircuit: true }
        : nextLoad(url, context);
    },
  });
  t.after(() => hook.deregister());
  process.chdir(root);

  const { GET: getArticles } = await loadRoute('app/api/articles/route.ts');
  const { queryParameters, responseProperties } = documentedRoute('/api/articles');
  const summaryProps = schemaProps('Article').filter((key) => key !== 'content');
  const sourceProps = schemaProps('Source');

  async function get(params, expectedSlugs) {
    const query = new URLSearchParams(params).toString();
    const res = await getArticles(req('/api/articles' + (query ? '?' + query : '')));
    assert.equal(res.status, 200, query || 'unfiltered list');
    const body = await res.json();
    assert.deepEqual(keys(body), [...responseProperties].sort());
    assert.deepEqual(body.items.map(({ slug }) => slug), expectedSlugs, query || 'unfiltered list');
    for (const item of body.items) {
      assert.deepEqual(keys(item), params.slug ? schemaProps('Article') : summaryProps);
      assert.equal(item.sources.length, 1);
      assert.deepEqual(keys(item.sources[0]), sourceProps);
    }
    return body;
  }

  const examples = {
    q: { value: 'amber', slugs: [amber] },
    category: { value: 'research', slugs: [zeta, moss] },
    since: { value: '2026-12-10', slugs: [zeta, amber] },
    until: { value: '2026-12-10', slugs: [amber, moss] },
    source: { value: 'amberexample', slugs: [amber] },
    sort: { value: 'quick', slugs: [moss, amber, zeta] },
    limit: { value: '1', slugs: [zeta], check: (body) => assert.equal(body.limit, 1) },
    page: { value: '2', params: { limit: '1' }, slugs: [amber], check: (body) => assert.equal(body.page, 2) },
    slug: { value: amber, slugs: [amber], check: (body) => assert.match(body.items[0].content, /# Amber/) },
  };
  assert.deepEqual([...queryParameters].sort(), keys(examples));
  await get({}, [zeta, amber, moss]);
  for (const name of queryParameters) {
    await t.test(name, async () => {
      const { value, params, slugs, check } = examples[name];
      const body = await get({ ...params, [name]: value }, slugs);
      check?.(body);
    });
  }
});
