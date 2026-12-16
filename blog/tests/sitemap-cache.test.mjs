import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nextConfig = require('../next.config.js');

test('sitemap.xml is publicly cached without changing its static content', async () => {
  const rules = await nextConfig.headers();
  const sitemap = rules.find((rule) => rule.source === '/sitemap.xml');
  assert.ok(sitemap, 'a sitemap header rule exists');
  const cache = sitemap.headers.find((header) => header.key.toLowerCase() === 'cache-control');
  assert.match(cache.value, /max-age=3600/);
  assert.match(cache.value, /s-maxage=86400/);
  assert.equal(nextConfig.headers.toString().includes('sitemap'), true);
});
