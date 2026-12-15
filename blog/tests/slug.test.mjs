import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSlugIndex, resolveSlug } from '../lib/slug.ts';

const entry = (category, filename, slug) => ({
  slug,
  legacySlug: `${category.toLowerCase().replace(/ /g, '-')}/${filename.replace('.md', '')}`,
  category,
  categorySlug: category.toLowerCase().replace(/ /g, '-'),
  filename,
  title: slug,
});

const articles = [
  entry('CS Academics', 'resources-328.md', 'cs-academics/nano-banana-3-launch-with-transparent-backgrounds-328'),
  entry('CS Academics', 'resources-272.md', 'cs-academics/github-rest-api-updates-272'),
  entry('AI Developer Tools', 'resources-318.md', 'ai-developer-tools/azul-stability-first-updates-close-53-cves-318'),
  entry('VC Firms', 'resources-318.md', 'vc-firms/what-ai-math-is-like-integer-multiplication-algorithm-318'),
  entry('AI Developer Tools', 'resources-327.md', 'ai-developer-tools/openface-release-327'),
];
const index = buildSlugIndex(articles);
const find = (...path) => resolveSlug(index, path);

test('an invented slug under a real category is a 404, not the number-matched digest', () => {
  assert.equal(find('cs-academics', 'whatever-328'), null, 'a made-up title with a real number is not that digest');
  assert.equal(find('cs-academics', 'nano-banana-3-launch-with-transparent-backgrounds-328')?.filename, 'resources-328.md', 'the real slug still works');
  assert.equal(find('cs-academics', 'resources-328')?.filename, 'resources-328.md', 'the explicit counter slug still works');
  assert.equal(find('vc-firms', 'github-rest-api-updates-272'), null, 'a bare slug from another category is not returned');
});

test('a bare file name shared by several categories resolves to nothing, not to the last one registered', () => {
  assert.equal(find('resources-318'), null, 'ambiguous bare file name is a miss');
  assert.equal(find('ai-developer-tools', 'resources-318')?.filename, 'resources-318.md', 'the category-qualified form is unambiguous');
  assert.equal(find('vc-firms', 'resources-318')?.category, 'VC Firms');
});

test('a unique bare slug still resolves, and a trailing .md is accepted', () => {
  assert.equal(find('openface-release-327')?.filename, 'resources-327.md');
  assert.equal(find('AI Developer Tools', 'resources-327.md')?.filename, 'resources-327.md', 'GitHub form with a spaced category name');
  assert.equal(find('ai-developer-tools', 'resources-327.md')?.filename, 'resources-327.md');
});

test('empty or junk paths are misses', () => {
  assert.equal(find(), null);
  assert.equal(find(''), null);
  assert.equal(resolveSlug(index, []), null);
});
