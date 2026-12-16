import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';

const blogRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typescriptUrl = pathToFileURL(path.join(blogRoot, 'node_modules', 'typescript', 'lib', 'typescript.js')).href;

// Node cannot run the blog's own import forms: the "@/" alias, extensionless "./x" imports of .ts
// files, and JSON imports without an attribute. This hook resolves them so the real route loads.
const hooks = `
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const blogRoot = ${JSON.stringify(blogRoot)};
export async function resolve(specifier, context, next) {
  if (specifier === 'next/server') {
    return { url: pathToFileURL(path.join(blogRoot, 'node_modules', 'next', 'server.js')).href, shortCircuit: true };
  }
  if (specifier === 'react/jsx-runtime') {
    return { url: pathToFileURL(path.join(blogRoot, 'node_modules', 'react', 'jsx-runtime.js')).href, shortCircuit: true };
  }
  if (specifier === 'next/og') {
    const mock = 'export class ImageResponse { constructor() {} async arrayBuffer() { return new Uint8Array([137, 80, 78, 71]).buffer; } }';
    return { url: 'data:text/javascript,' + encodeURIComponent(mock), shortCircuit: true };
  }
  let base = null;
  if (specifier.startsWith('@/')) base = path.join(blogRoot, specifier.slice(2));
  else if (specifier.startsWith('.') && context.parentURL && context.parentURL.startsWith('file:')) {
    base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  if (base) {
    for (const candidate of [base, base + '.ts', base + '.tsx']) {
      if (existsSync(candidate) && statSync(candidate).isFile()) {
        if (candidate.endsWith('.tsx')) {
          const mod = await import(${JSON.stringify(typescriptUrl)});
          const ts = mod.default || mod;
          const out = ts.transpileModule(readFileSync(candidate, 'utf8'), {
            fileName: candidate,
            compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
          }).outputText;
          return { url: 'data:text/javascript;base64,' + Buffer.from(out).toString('base64'), shortCircuit: true };
        }
        const isJson = candidate.endsWith('.json');
        return {
          url: pathToFileURL(candidate).href,
          shortCircuit: true,
          ...(isJson ? { format: 'json', importAttributes: { type: 'json' } } : {}),
        };
      }
    }
  }
  return next(specifier, context);
}
`;
register(`data:text/javascript,${encodeURIComponent(hooks)}`);

const { GET } = await import('../app/api/articles/route.ts');
const { GET: GET_OG } = await import('../app/og/[...slug]/route.tsx');
const { NextRequest } = await import('next/server.js');

const req = (query) => new NextRequest(`https://api.test/api/articles${query}`);
const index = JSON.parse(fs.readFileSync(path.join(blogRoot, 'lib', 'articles-index.json'), 'utf8'));

test('a 404 for a briefing is not cached', async () => {
  const res = await GET(req('?slug=no-such-briefing-zzz'));
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('cache-control'), 'no-store', 'a 404 must not be cached');
});

test('an existing briefing keeps the public cache header', async () => {
  const slug = index.articles[0].slug;
  const res = await GET(req(`?slug=${encodeURIComponent(slug)}`));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('cache-control'), /max-age=600/);
});

test('a list request reads each digest file at most once, and a repeat request reads none', async () => {
  const reads = new Map();
  const realRead = fs.readFileSync;
  fs.readFileSync = function (file, ...rest) {
    const key = String(file);
    reads.set(key, (reads.get(key) || 0) + 1);
    return realRead.call(fs, file, ...rest);
  };
  try {
    const first = await GET(req('?limit=100'));
    assert.equal(first.status, 200);
    await GET(req('?limit=100'));
  } finally {
    fs.readFileSync = realRead;
  }
  assert.ok(reads.size > 0, 'the list read some digest files');
  const worst = Math.max(...reads.values());
  assert.equal(worst, 1, `a digest file was read more than once (max ${worst})`);
});

test('an invalid sort or page is a 400, and accepted values still answer 200', async () => {
  for (const query of ['?sort=bogus', '?sort=oldest', '?sort=Newest', '?page=0', '?page=abc', '?page=2.5', '?page=-1']) {
    const res = await GET(req(query));
    assert.equal(res.status, 400, query);
    assert.ok((await res.json()).error, `${query} must explain the error`);
  }

  for (const query of ['?sort=newest', '?sort=quick', '?sort=quickest', '?sort=alphabetical', '?page=1', '?page=2']) {
    const res = await GET(req(query));
    assert.equal(res.status, 200, query);
  }

  const pastEnd = await GET(req('?page=999999'));
  assert.equal(pastEnd.status, 200);
  assert.deepEqual((await pastEnd.json()).items, []);
});

test('an OG card for an unknown briefing is a 404, and a real briefing still has an image', async () => {
  const missing = await GET_OG(new Request('https://blog.test/og/no-such-briefing-zzz'), { params: { slug: ['no-such-briefing-zzz'] } });
  assert.equal(missing.status, 404);
  const slug = index.articles[0].slug.split('/');
  const real = await GET_OG(new Request(`https://blog.test/og/${index.articles[0].slug}`), { params: { slug } });
  assert.equal(real.status, 200);
  assert.equal(real.headers.get('content-type'), 'image/png');
});

test('a query with no searchable terms returns nothing, not the whole archive', async () => {
  for (const q of ['日本', '!!!', '%20%20%20']) {
    const res = await GET(req(`?q=${q}`));
    assert.equal(res.status, 200, q);
    const body = await res.json();
    assert.equal(body.total, 0, `${q} must not match the archive`);
    assert.deepEqual(body.items, []);
  }
});

test('search matches the start of words, not the inside of them', async () => {
  const tokenized = index.articles.filter((a) =>
    (a.searchKeywords || `${a.title} ${a.category} ${a.description}`).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).some((k) => k.startsWith('arm')),
  );
  const res = await GET(req('?q=arm&limit=100'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.total, tokenized.length, 'only briefings with a word starting with arm');
  assert.ok(tokenized.length > 0, 'the archive does contain such words');
  assert.ok(tokenized.length < index.articles.length, 'it is not the whole archive');
  for (const item of body.items) {
    // The response item is a projection, so check the full index entry by slug.
    const full = index.articles.find((a) => a.slug === item.slug);
    const fullHay = (full?.searchKeywords || `${item.title} ${item.description || ''} ${item.category || ''}`).toLowerCase();
    assert.ok(fullHay.split(/[^a-z0-9]+/).filter(Boolean).some((k) => k.startsWith('arm')), item.slug);
  }

  // Plurals and derived words still match: "robot" finds "robots" and "robotics" (whole-word matching lost 60% of these).
  const robots = await (await GET(req('?q=robot&limit=1'))).json();
  const substring = index.articles.filter((a) => (a.searchKeywords || `${a.title} ${a.category} ${a.description}`).toLowerCase().includes('robot')).length;
  assert.ok(robots.total > substring * 0.9, `robot finds ${robots.total} of ${substring} briefings that contain it`);
});

test('until is inclusive, a reversed range is empty, and an invalid until is a 400', async () => {
  const sample = index.articles[0];
  const sameDay = await GET(req(`?since=${sample.date}&until=${sample.date}&limit=100`));
  assert.equal(sameDay.status, 200);
  const sameBody = await sameDay.json();
  assert.ok(sameBody.items.length > 0);
  assert.ok(sameBody.items.every((item) => item.date === sample.date));

  const maxDate = index.articles.reduce((max, a) => (a.date > max ? a.date : max), '');
  const minDate = index.articles.reduce((min, a) => (a.date < min ? a.date : min), '9999-99-99');
  const reversed = await GET(req(`?since=${maxDate}&until=${minDate}&limit=100`));
  assert.equal(reversed.status, 200);
  const reversedBody = await reversed.json();
  assert.equal(reversedBody.total, 0);
  assert.deepEqual(reversedBody.items, []);

  for (const until of ['2026-02-30', '2026-1-5', 'not-a-date']) {
    const res = await GET(req(`?until=${until}`));
    assert.equal(res.status, 400, until);
    assert.match((await res.json()).error, /until/);
  }
});

test('source keeps only briefings whose X/Twitter sources include the handle', async () => {
  let sample = null;
  let handle = null;
  for (const article of index.articles.slice(0, 30)) {
    const detail = await (await GET(req(`?slug=${encodeURIComponent(article.slug)}`))).json();
    const source = detail.items[0].sources.find((s) => /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[^/]+\/status\//i.test(s.url));
    if (source) {
      sample = article;
      handle = new URL(source.url).pathname.split('/').filter(Boolean)[0].replace(/^@/, '').toLowerCase();
      break;
    }
  }
  assert.ok(sample && handle, 'the archive has a briefing with an X source link');

  const res = await GET(req(`?category=${encodeURIComponent(sample.categorySlug)}&source=${encodeURIComponent(handle)}&limit=100`));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.items.some((item) => item.slug === sample.slug), 'the sampled briefing is in the results');
  for (const item of body.items) {
    assert.ok(item.sources.some((s) => {
      try {
        const u = new URL(s.url);
        return /^(?:www\.|mobile\.)?(?:x|twitter)\.com$/i.test(u.hostname)
          && u.pathname.split('/').filter(Boolean)[0]?.replace(/^@/, '').toLowerCase() === handle;
      } catch {
        return false;
      }
    }), `${item.slug} cites @${handle}`);
  }

  const upper = await GET(req(`?category=${encodeURIComponent(sample.categorySlug)}&source=${encodeURIComponent('@' + handle.toUpperCase())}&limit=100`));
  assert.equal(upper.status, 200);
  assert.equal((await upper.json()).total, body.total, 'handles are case-insensitive and may start with @');

  const unknown = await GET(req('?source=no_such_handle_anywhere_zzz'));
  assert.equal(unknown.status, 200);
  const unknownBody = await unknown.json();
  assert.equal(unknownBody.total, 0);
  assert.deepEqual(unknownBody.items, []);
});
