import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imports } from '../src/data/markets.ts';

test('derived import shares provide an attributable, crawlable download', () => {
  const file = readFileSync('dist/data/india-import-shares.csv', 'utf8');
  const lines = file.trim().split('\r\n');
  assert.equal(lines.length, 37);
  for (const row of imports.filter(d => d.year === '2025')) {
    const matches = lines.filter(l => l.includes(row.url));
    assert.equal(matches.length, 1);
    const line = matches[0];
    assert.ok(line.includes('"'+Number(row.share.toFixed(4))+'"'));
    assert.ok(line.includes(row.iso === 'EUN' ? 'External EU imports only' : 'Includes intra-EU imports'));
    assert.ok(line.includes('UN Comtrade via World Bank WITS'));
    const prev = imports.find(p => p.year === '2024' && p.iso === row.iso && p.code === row.code);
    if (prev) {
      assert.ok(line.includes(prev.url));
      assert.ok(line.includes('"'+Number((row.share - prev.share).toFixed(4))+'"'));
    } else assert.ok(!line.includes('/year/2024/'));
  }
  const marketPage = readFileSync('dist/tools/markets.html', 'utf8');
  assert.match(marketPage, /"@type":"Dataset"/);
  assert.match(marketPage, /"contentUrl":"https:\/\/aresyntechnologies.com\/data\/india-import-shares.csv"/);
  assert.match(marketPage, /href="\/data\/india-import-shares.csv"/);
});

test('the homepage keeps the search console verification tags', () => {
  const head = readFileSync('dist/index.html', 'utf8').split('</head>')[0];
  assert.match(head, /<meta name="google-site-verification" content="[^"]+"/);
  assert.match(head, /<meta name="msvalidate\.01" content="[0-9A-F]{32}"/);
  assert.doesNotMatch(readFileSync('dist/contact.html', 'utf8'), /msvalidate\.01|google-site-verification/);
});
