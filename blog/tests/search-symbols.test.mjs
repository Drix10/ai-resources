import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRoute, req } from './route-helper.mjs';

const { articles } = JSON.parse(fs.readFileSync(new URL('../lib/articles-index.json', import.meta.url), 'utf8'));
const { GET } = await loadRoute('app/api/articles/route.ts');

// The generated keywords are stripped to letters and digits, so "C++" only survives in these fields.
const rawText = (a) => `${a.title} ${a.description} ${(a.items || []).join(' ')}`.toLowerCase();
const slugsWith = (needle) => articles.filter((a) => rawText(a).includes(needle)).map((a) => a.slug).sort();

async function search(q) {
  const res = await GET(req(`?q=${encodeURIComponent(q)}&limit=100`));
  assert.equal(res.status, 200, q);
  const body = await res.json();
  return { total: body.total, slugs: body.items.map((i) => i.slug).sort() };
}

test('C++ matches the briefings that carry it, not every briefing with a c in it', async () => {
  const expected = slugsWith('c++');
  assert.ok(expected.length > 0, 'the archive has briefings that mention C++');
  const { total, slugs } = await search('C++');
  assert.ok(total < articles.length / 10, `C++ matched ${total} of ${articles.length} briefings`);
  assert.deepEqual(slugs, expected);
});

test('c# matches only the briefings that carry it', async () => {
  const expected = slugsWith('c#');
  assert.ok(expected.length > 0, 'the archive has a briefing that mentions C#');
  const { total, slugs } = await search('c#');
  assert.ok(total < articles.length / 10, `c# matched ${total} of ${articles.length} briefings`);
  assert.deepEqual(slugs, expected);
});

test('a word in another script makes the query match nothing, not the rest of the words', async () => {
  const { total } = await search('日本 AI');
  assert.equal(total, 0);
});

test('an accented Latin word is still searched, with or without its accent', async () => {
  const accented = await search('Pokémon');
  assert.ok(accented.total > 0, 'the archive has briefings that mention Pokémon');
  assert.deepEqual(await search('Pokemon'), accented);
});
