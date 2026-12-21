import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../lib/render.ts';

test('angle-bracket autolink, markdown link, and bare link with & escape href exactly once', () => {
  const expected = 'href="https://a.com/?a=1&amp;b=2"';
  const cases = [
    '<https://a.com/?a=1&b=2>',
    '[text](https://a.com/?a=1&b=2)',
    'https://a.com/?a=1&b=2',
  ];
  for (const md of cases) {
    const out = renderMarkdown(md);
    assert.ok(out.includes(expected), `${md} -> ${out}`);
    assert.doesNotMatch(out, /&amp;amp;/, `${md} -> ${out}`);
  }
});

test('javascript and data angle-bracket autolinks render no link', () => {
  for (const md of ['<javascript:alert(1)>', '<data:text/html,hi>', '[x](&#106;avascript:alert(1))']) {
    const out = renderMarkdown(md);
    assert.doesNotMatch(out, /<a\b/i, `${md} -> ${out}`);
  }
});

test('an unknown named entity in a link stays as written', () => {
  const out = renderMarkdown('[x](https://a.com/?q=&constructor;)');
  assert.ok(out.includes('href="https://a.com/?q=&amp;constructor;"'), out);
});
