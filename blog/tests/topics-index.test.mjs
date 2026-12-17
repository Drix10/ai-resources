import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadRoute } from './route-helper.mjs';

// The TSX loader emits a data URL, so resolve Next's Link from this test file.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'next/link') return { url: import.meta.resolve('next/link.js'), shortCircuit: true };
    return next(specifier, context);
  },
});

const { default: TopicsIndex, metadata } = await loadRoute('app/topics/page.tsx');
hooks.deregister();
const { absolute } = await loadRoute('lib/site.ts');

test('the index links each topic and shows its full count and newest date', (t) => {
  const topic = { slug: 'example', name: 'Example', about: 'Example briefings', count: 1234, newest: '2026-01-02', items: [] };
  const read = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', (file, ...args) =>
    String(file).endsWith('topics.json') ? JSON.stringify({ topics: [topic], timeline: [] }) : read(file, ...args));
  const html = renderToStaticMarkup(TopicsIndex());
  assert.equal(metadata.alternates.canonical, absolute('/topics'));
  for (const text of ['href="/topics/example"', 'Example', topic.about, '1,234', topic.newest, 'href="/timeline"']) {
    assert.ok(html.includes(text), text);
  }
});

test('the index handles missing data', (t) => {
  t.mock.method(fs, 'readFileSync', () => { throw new Error('missing topics'); });
  assert.match(renderToStaticMarkup(TopicsIndex()), /No topics available/);
});
