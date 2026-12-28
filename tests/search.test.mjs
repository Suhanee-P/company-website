import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the homepage keeps the search console verification tags', () => {
  const head = readFileSync('dist/index.html', 'utf8').split('</head>')[0];
  assert.match(head, /<meta name="google-site-verification" content="[^"]+"/);
  assert.match(head, /<meta name="msvalidate\.01" content="[0-9A-F]{32}"/);
  assert.doesNotMatch(readFileSync('dist/contact.html', 'utf8'), /msvalidate\.01|google-site-verification/);
});
