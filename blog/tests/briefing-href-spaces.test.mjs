import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute } from './route-helper.mjs';

const { briefingHref } = await loadRoute('lib/signals.ts');
const { findSummary, getArticleBySlug, getAllCategories } = await loadRoute('lib/markdown.ts');

test('briefingHref preserves #item anchor when headline whitespace differs (double space or U+202F)', () => {
  const category = getAllCategories().find((c) => c.slug === 'ai-professionals-and-community');
  assert.ok(category);
  const summary = findSummary([category.slug, 'resources-045']);
  assert.ok(summary, 'expected summary for resources-045');
  const article = getArticleBySlug(summary.slug.split('/'));
  assert.ok(article);
  const section = article.sections.find((s) => s.title.includes('Llama 4 Vision'));
  assert.ok(section, 'expected Llama 4 Vision section in resources-045');

  const base = {
    category: category.name,
    date: '2026-01-01',
    briefing: 'https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-045.md',
    url: 'https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-045.md',
  };

  const doubleSpace = briefingHref({ ...base, headline: section.title.replace(/\s+/, '  ') });
  assert.ok(doubleSpace.endsWith(`#${section.id}`), doubleSpace);

  const narrowNbsp = briefingHref({ ...base, headline: section.title.replace(/\s+/, '\u202f') });
  assert.ok(narrowNbsp.endsWith(`#${section.id}`), narrowNbsp);
});
