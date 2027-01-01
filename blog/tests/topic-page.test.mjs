import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadRoute } from './route-helper.mjs';

const { default: TopicPage, generateStaticParams, generateMetadata } = await loadRoute('app/topics/[slug]/page.tsx');
const { topicSummary, getTopics } = await loadRoute('lib/topics.ts');

test('the count sentence matches the Markdown topic pages for one, all and newest-of briefings', () => {
  assert.equal(topicSummary(1, 1), 'The one briefing that mentions it, from every category, newest first.');
  assert.equal(topicSummary(23, 23), 'All 23 briefings that mention it, from every category, newest first.');
  assert.equal(topicSummary(100, 2421), 'The 100 newest of 2,421 briefings that mention it, from every category, newest first.');
});

test('every topic in the data gets a page, with its feed and its briefings linked', async () => {
  const topics = getTopics().topics;
  assert.deepEqual(generateStaticParams().map((p) => p.slug), topics.map((t) => t.slug));
  const topic = topics.find((t) => t.items.length > 1);
  const html = renderToStaticMarkup(await TopicPage({ params: Promise.resolve({ slug: topic.slug }) }));
  assert.ok(html.includes(topic.name) && html.includes(topic.about));
  assert.ok(html.includes(`href="/topics/${topic.slug}/feed.xml"`));
  assert.equal((html.match(/<li /g) || []).length, topic.items.length, 'one entry per briefing');
  const meta = await generateMetadata({ params: Promise.resolve({ slug: topic.slug }) });
  assert.match(meta.alternates.canonical, new RegExp(`/topics/${topic.slug}$`));
  assert.match(meta.alternates.types['application/rss+xml'], /feed\.xml$/);
});

test('an unknown topic is not found', async () => {
  assert.equal((await generateMetadata({ params: Promise.resolve({ slug: 'no-such-topic' }) })).robots.index, false);
  await assert.rejects(() => TopicPage({ params: Promise.resolve({ slug: 'no-such-topic' }) }), (e) => e?.digest === 'NEXT_HTTP_ERROR_FALLBACK;404');
});
