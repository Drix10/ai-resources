// /weekly/feed.xml exists; the page must advertise it, as the topic pages do.
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadRoute } from './route-helper.mjs';

const { default: WeeklyPage, metadata } = await loadRoute('app/weekly/page.tsx');
const { absolute } = await loadRoute('lib/site.ts');

test('the weekly page metadata lists the RSS feed', () => {
  assert.equal(metadata.alternates.types['application/rss+xml'], absolute('/weekly/feed.xml'));
});

test('the weekly page links to the feed', () => {
  const html = renderToStaticMarkup(WeeklyPage());
  assert.match(html, /href="\/weekly\/feed\.xml"/);
  assert.match(html, />RSS</);
});
