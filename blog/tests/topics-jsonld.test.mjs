import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadRoute } from './route-helper.mjs';

const { default: TopicPage } = await loadRoute('app/topics/[slug]/page.tsx');
const { default: TimelinePage } = await loadRoute('app/timeline/page.tsx');
const { getTopics } = await loadRoute('lib/topics.ts');
const { SITE_URL } = await loadRoute('lib/site.ts');
const { briefingHref } = await loadRoute('lib/signals.ts');

// Where an entry must point: its briefing page on the blog, else the briefing on GitHub.
const destination = (item) => {
  const href = briefingHref({ briefing: item.briefing, category: item.category, headline: item.title, date: item.date, url: item.briefing });
  return href.startsWith('/') ? `${SITE_URL}${href}` : href;
};

// Every <script type="application/ld+json"> block on a rendered page, parsed.
const blocks = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));

// The name a page shows for an entry: the title without a leading emoji or bullet.
const nameOf = (title) => title.replace(/^[^\p{L}\p{N}]+/u, '');

test('a topic page emits a CollectionPage with the first 20 briefings and a BreadcrumbList', async () => {
  const topic = getTopics().topics.find((t) => t.items.length > 1);
  const html = renderToStaticMarkup(await TopicPage({ params: Promise.resolve({ slug: topic.slug }) }));
  const schemas = blocks(html);
  const collection = schemas.find((s) => s['@type'] === 'CollectionPage');
  const breadcrumbs = schemas.find((s) => s['@type'] === 'BreadcrumbList');
  assert.ok(collection, 'the topic page carries a CollectionPage');
  assert.ok(breadcrumbs, 'the topic page carries a BreadcrumbList');

  const url = `${SITE_URL}/topics/${topic.slug}`;
  assert.equal(collection.url, url);
  assert.equal(collection.name, `${topic.name}: briefings`);
  assert.equal(collection.about.name, topic.name);
  assert.equal(collection.mainEntity['@type'], 'ItemList');
  assert.equal(collection.mainEntity.numberOfItems, topic.items.length);

  const shown = topic.items.slice(0, 20);
  assert.equal(collection.mainEntity.itemListElement.length, shown.length);
  collection.mainEntity.itemListElement.forEach((element, index) => {
    assert.equal(element['@type'], 'ListItem');
    assert.equal(element.position, index + 1);
    assert.equal(element.name, nameOf(shown[index].title));
    assert.equal(element.url, destination(shown[index]), 'every entry links to its own briefing');
  });

  assert.deepEqual(breadcrumbs.itemListElement.map((item) => item.name), ['Home', 'Topics', topic.name]);
  assert.deepEqual(breadcrumbs.itemListElement.map((item) => item.item), [SITE_URL, `${SITE_URL}/topics`, url]);
});

test('the timeline page emits a CollectionPage with the newest 20 releases', () => {
  const newest = [...getTopics().timeline]
    .filter((release) => release.date && !Number.isNaN(Date.parse(release.date)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 20);
  const html = renderToStaticMarkup(TimelinePage());
  const collection = blocks(html).find((s) => s['@type'] === 'CollectionPage');
  assert.ok(collection, 'the timeline carries a CollectionPage');
  assert.equal(collection.url, `${SITE_URL}/timeline`);
  assert.equal(collection.name, 'AI release timeline');

  assert.equal(collection.mainEntity['@type'], 'ItemList');
  assert.equal(collection.mainEntity.numberOfItems, newest.length);
  assert.equal(collection.mainEntity.itemListElement.length, newest.length);
  collection.mainEntity.itemListElement.forEach((element, index) => {
    assert.equal(element.position, index + 1);
    assert.equal(element.name, nameOf(newest[index].title));
    assert.equal(element.url, destination(newest[index]), 'every release links to its own briefing');
  });
  if (newest.length > 1) {
    const dates = newest.map((release) => release.date);
    assert.deepEqual(dates, [...dates].sort().reverse(), 'the list runs newest first');
  }
});
