// The topic feed's channel points at the topic page and describes the topic itself (issue #240).
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRoute, req } from './route-helper.mjs';

const { rssDocument } = await loadRoute('lib/feed.ts');
const { SITE_URL, absolute } = await loadRoute('lib/site.ts');
const { getTopics } = await loadRoute('lib/topics.ts');
const { GET } = await loadRoute('app/topics/[slug]/feed.xml/route.ts');

const channelOf = (xml) => {
  const channel = xml.slice(xml.indexOf('<channel>'), xml.indexOf('</channel>'));
  return {
    link: channel.match(/<link>([^<]*)<\/link>/)?.[1],
    description: channel.match(/<description>([^<]*)<\/description>/)?.[1],
  };
};

test('a topic feed links to its topic page and describes the topic', async () => {
  const topic = getTopics().topics.find((t) => t.items.some((item) => item.date));
  const res = await GET(req(`/topics/${topic.slug}/feed.xml`), { params: Promise.resolve({ slug: topic.slug }) });
  assert.equal(res.status, 200);
  const channel = channelOf(await res.text());
  assert.equal(channel.link, absolute(`/topics/${topic.slug}`));
  assert.equal(channel.description, topic.about);
});

test('the site feed and a feed without a channel keep the site description', () => {
  const plain = rssDocument(SITE_URL, []);
  const site = channelOf(plain);
  assert.equal(site.link, SITE_URL);
  assert.match(site.description, /Curated technical research/);
});

test('a channel that sets its own description replaces the site one', () => {
  const xml = rssDocument(SITE_URL, [], {
    title: 'T', pageUrl: 'https://blogs.drix10.com/topics/x', feedUrl: 'https://blogs.drix10.com/topics/x/feed.xml', description: 'All about x',
  });
  assert.equal(channelOf(xml).description, 'All about x');
});
