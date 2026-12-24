// A badge is an XML document, so a name with a control character has no answer a parser accepts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRoute, req } from './route-helper.mjs';

const { GET } = await loadRoute('app/api/badge/[name]/route.ts');

const get = (name) => GET(req(`/api/badge/${encodeURIComponent(name)}`), { params: { name } });

// Everything XML 1.0 allows: tab, newline, carriage return, and the printable range.
const XML_INVALID = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

test('a control character in the name is a 400', async () => {
  const res = await get('a\u0001b');
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /XML/);
});

test('U+FFFE in the name is a 400', async () => {
  const res = await get('a\uFFFEb');
  assert.equal(res.status, 400);
});

test('21 emoji are 21 characters, not 42 UTF-16 units', async () => {
  const name = '🙂'.repeat(21);
  const res = await get(name);
  assert.equal(res.status, 200);
  const svg = await res.text();
  assert.ok(svg.startsWith('<svg '));
  assert.doesNotMatch(svg, XML_INVALID);
});

test('a plain name still renders, and every 200 body is valid XML text', async () => {
  for (const name of ['Steam', 'A & B', 'Tools <APIs>', 'x'.repeat(40)]) {
    const res = await get(name);
    assert.equal(res.status, 200, `${name} is a valid name`);
    const svg = await res.text();
    assert.doesNotMatch(svg, XML_INVALID);
    assert.match(res.headers.get('content-type') ?? '', /image\/svg\+xml/);
  }
});

test('41 characters is still a 400', async () => {
  const res = await get('x'.repeat(41));
  assert.equal(res.status, 400);
});
