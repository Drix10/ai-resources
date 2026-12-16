import test from 'node:test';
import assert from 'node:assert/strict';
import { searchUrl } from '../lib/url.ts';

test('signal names link to an encoded search query', () => {
  assert.equal(searchUrl({ q: 'Nano Banana' }), '/search?q=Nano+Banana');
  assert.equal(searchUrl({ q: 'HappyWan' }), '/search?q=HappyWan');
  assert.equal(new URL(searchUrl({ q: 'Nano Banana' }), 'https://blog.test').searchParams.get('q'), 'Nano Banana');
});
