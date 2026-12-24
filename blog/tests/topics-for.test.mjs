import assert from 'node:assert/strict';
import test from 'node:test';
import { getTopics, topicsFor } from '../lib/topics.ts';

const topics = getTopics()?.topics ?? [];
const sharedBriefing = topics
  .flatMap((topic) => topic.items.map((item) => item.briefing))
  .find((briefing) => topics.filter((topic) => topic.items.some((item) => item.briefing === briefing)).length > 1);

test('topicsFor returns every topic containing the exact briefing URL', () => {
  assert.ok(sharedBriefing, 'committed topic data contains a briefing shared by multiple topics');
  const expected = topics
    .filter((topic) => topic.items.some((item) => item.briefing === sharedBriefing))
    .map(({ slug, name }) => ({ slug, name }));

  assert.ok(expected.length >= 2);
  const actual = topicsFor(sharedBriefing);
  assert.deepEqual(actual, expected);
  assert.ok(actual.every((topic) => Object.keys(topic).sort().join(',') === 'name,slug'));
});

test('topicsFor returns an empty array for unknown or partial briefing URLs', () => {
  assert.deepEqual(topicsFor('https://github.com/Drix10/ai-resources/unknown.md'), []);
  if (topics[0]?.items[0]) {
    assert.deepEqual(topicsFor(`${topics[0].items[0].briefing}-partial`), []);
  }
});
