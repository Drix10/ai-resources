import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadRoute } from './route-helper.mjs';

const { default: WeeklyPage, metadata, revalidate } = await loadRoute('app/weekly/page.tsx');
const { absolute } = await loadRoute('lib/site.ts');

function renderWeeks(t, weeks) {
  const read = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', (file, ...args) =>
    String(file).endsWith('signals-history.json') ? JSON.stringify(weeks) : read(file, ...args));
  return renderToStaticMarkup(WeeklyPage());
}

test('weekly sections use stable feed anchors, newest first, with counts and search links', (t) => {
  const html = renderWeeks(t, [
    { asOf: '2026-11-25', stories: 1, rising: [], mostCovered: [] },
    {
      asOf: '2026-12-02',
      stories: 1234,
      rising: [
        { name: 'A & B', stage: 'new', stories: 3, expected: 0 },
        { name: 'Tools', stage: 'rising', stories: 9, expected: 2.5 },
      ],
      mostCovered: [{ name: 'C++', stories: 12 }],
    },
  ]);
  assert.equal(revalidate, false);
  assert.equal(metadata.alternates.canonical, absolute('/weekly'));
  assert.match(html, /id="week-2026-12-02".*Week to Dec 2, 2026.*id="week-2026-11-25"/);
  assert.match(html, /1,234 stories counted/);
  assert.match(html, /1 story counted/);
  assert.match(html, /href="\/search\?q=A\+%26\+B".*3 stories · 0 expected/);
  assert.match(html, /href="\/search\?q=Tools".*9 stories · 2.5 expected/);
  assert.match(html, /href="\/search\?q=C%2B%2B".*12 stories/);
  assert.equal(html.match(/>new</g)?.length, 1);
});

test('empty history shows a message without week sections', (t) => {
  const html = renderWeeks(t, []);
  assert.match(html, /No history yet/);
  assert.doesNotMatch(html, /id="week-/);
});
