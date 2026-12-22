import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute } from './route-helper.mjs';

const { briefingHref } = await loadRoute('lib/signals.ts');
const { getAllArticles, getArticleBySlug } = await loadRoute('lib/markdown.ts');

test('briefingHref preserves #item anchor when headline whitespace differs (double space or U+202F)', () => {
  let summary = null;
  let section = null;
  for (const item of getAllArticles()) {
    const article = getArticleBySlug(item.slug.split('/'));
    const found = article?.sections.find((s) => /\s/.test(s.title) && s.id.startsWith('item-'));
    if (found) {
      summary = item;
      section = found;
      break;
    }
  }
  assert.ok(summary && section, 'expected at least one briefing section with whitespace');

  const briefing = `https://github.com/Drix10/ai-resources/blob/main/${encodeURIComponent(summary.category)}/${summary.filename}`;
  const base = { category: summary.category, date: summary.date, briefing, url: briefing };

  const doubleSpace = briefingHref({ ...base, headline: section.title.replace(/\s+/, '  ') });
  assert.equal(doubleSpace, `/articles/${summary.slug}#${section.id}`);

  const narrowNbsp = briefingHref({ ...base, headline: section.title.replace(/\s+/, '\u202f') });
  assert.equal(narrowNbsp, `/articles/${summary.slug}#${section.id}`);
});
