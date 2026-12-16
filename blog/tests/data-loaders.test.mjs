import test from 'node:test';
import assert from 'node:assert/strict';
import { getWeeks, parseWeeks } from '../lib/weekly.ts';
import { getTopics, parseTopics } from '../lib/topics.ts';

test('getWeeks reads the committed history: up to 12 weeks, newest first, each with its counts', () => {
  const weeks = getWeeks();
  assert.ok(weeks.length > 0 && weeks.length <= 12);
  for (let i = 1; i < weeks.length; i++) assert.ok(weeks[i - 1].asOf > weeks[i].asOf, 'newest first');
  for (const w of weeks) {
    assert.match(w.asOf, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(w.rising.every((r) => r.name && ['new', 'rising'].includes(r.stage) && Number.isFinite(r.stories)));
    assert.ok(w.mostCovered.every((c) => c.name && Number.isFinite(c.stories)));
  }
});

test('parseWeeks drops malformed weeks and entries and sorts newest first', () => {
  assert.deepEqual(parseWeeks(null), []);
  assert.deepEqual(parseWeeks({ asOf: '2026-12-14' }), []);
  const weeks = parseWeeks([
    { asOf: '2026-12-07', stories: 3, rising: [{ name: 'A', stage: 'new', stories: 4, expected: 0.5 }, { name: '', stage: 'new', stories: 1, expected: 0 }, { name: 'B', stage: 'odd', stories: 1, expected: 0 }], mostCovered: [{ name: 'C', stories: 5 }, { stories: 2 }] },
    { asOf: 'not a date', stories: 1, rising: [], mostCovered: [] },
    { asOf: '2026-12-14', stories: 'x', rising: [], mostCovered: [] },
    null,
  ]);
  assert.deepEqual(weeks.map((w) => w.asOf), ['2026-12-14', '2026-12-07']);
  assert.equal(weeks[0].stories, 0, 'a bad count reads as 0');
  assert.deepEqual(weeks[1].rising, [{ name: 'A', stage: 'new', stories: 4, expected: 0.5 }]);
  assert.deepEqual(weeks[1].mostCovered, [{ name: 'C', stories: 5 }]);
});

test('getTopics reads the committed topics and timeline', () => {
  const data = getTopics();
  assert.ok(data && data.topics.length > 0 && data.timeline.length > 0);
  for (const t of data.topics) {
    assert.match(t.slug, /^[a-z0-9-]+$/);
    assert.ok(t.name && t.about && t.count >= t.items.length);
    assert.ok(t.items.every((i) => i.title && i.category && i.briefing.startsWith('https://github.com/')));
  }
});

test('parseTopics drops malformed topics and items, and reads unusable data as none', () => {
  assert.equal(parseTopics(null), null);
  assert.equal(parseTopics({ topics: [] }), null);
  const item = { date: '2026-12-14', title: 'T', category: 'C', briefing: 'https://github.com/x' };
  const data = parseTopics({
    topics: [
      { slug: 'ok', name: 'Ok', about: 'About', count: 2, newest: '2026-12-14', items: [item, { title: '' }] },
      { slug: 'Bad Slug', name: 'Bad', about: 'About', count: 1, newest: '', items: [] },
    ],
    timeline: [item, null],
  });
  assert.deepEqual(data.topics.map((t) => t.slug), ['ok']);
  assert.equal(data.topics[0].items.length, 1);
  assert.equal(data.timeline.length, 1);
});
