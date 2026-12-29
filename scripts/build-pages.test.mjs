// Tests for build-pages.mjs: escaping of hostile input, valid JSON-LD, one page per entry, sitemap and feed.
import { mkdtempSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { buildPages } from './build-pages.mjs';

const evil = '</script><script>alert(1)</script> "quoted" & <b>bold</b>';
const data = {
  collections: { build: 'Build', saves: 'Saves' },
  items: [
    { id: 'good', name: 'Good Tool', cat: 'build', group: 'Dev tooling', kind: 'tool', url: 'https://good.example/', what: 'A tool that does a useful thing well.', why: 'Use it when you need that useful thing.', cost: 'open-source', status: 'active', license: 'MIT', tags: ['a', 'b'], verified: '2026-12-01', stars: 1234 },
    { id: 'evil', name: evil, cat: 'build', group: 'Dev tooling', kind: 'tool', url: 'javascript:alert(1)', what: evil, why: evil, cost: 'free', status: 'active', tags: ['a', 'x"y'], verified: '2026-12-02', links: ['javascript:alert(2)', 'https://ok.example/?a=1&b=2'] },
    { id: 'paper-one', name: 'A Paper', cat: 'build', group: 'Papers', kind: 'paper', url: 'https://arxiv.org/abs/1', what: 'A paper about something interesting enough.', authors: ['A. One', 'B. Two'], year: 2020, status: 'active', cost: 'free', tags: ['a', 'b'], verified: '2026-12-03' },
    { id: 'gone', name: 'Gone', cat: 'build', group: 'Dev tooling', kind: 'tool', url: 'https://gone.example/', what: 'A shut down service for the test.', status: 'shut-down', cost: 'paid', tags: ['a', 'b'], verified: '2026-12-04' },
    { id: 'Bad_Id', name: 'Unsafe id', cat: 'build', url: 'https://x.example/', what: 'Skipped because the id is not slug-safe.' },
    { id: 'nodesc', name: 'No text', cat: 'build', url: 'https://y.example/' },
  ],
};
const out = mkdtempSync(join(tmpdir(), 'pages-'));
const r = buildPages({ data, outDir: out, today: '2026-12-16' });

assert.equal(r.entries, 4); assert.equal(r.skipped, 2); assert.equal(r.collections, 1, 'empty collections get no page');
assert.deepEqual(readdirSync(join(out, 't')).sort(), ['evil', 'gone', 'good', 'paper-one']);
assert.ok(!existsSync(join(out, 'c', 'saves')));

const read = (p) => readFileSync(join(out, p), 'utf8');
const evilHtml = read('t/evil/index.html');
assert.ok(!evilHtml.includes('<script>alert'), 'script tag from data must be escaped');
assert.ok(!/href="javascript:/i.test(evilHtml) && !evilHtml.includes('javascript:alert'), 'javascript: links are dropped');
assert.ok(evilHtml.includes('https://ok.example/?a=1&amp;b=2'), 'good link kept and escaped');
assert.ok(!evilHtml.includes('x"y'), 'quotes in attributes are escaped');
// the JSON-LD block must parse and must not be able to close its own <script>
for (const id of ['good', 'evil', 'paper-one', 'gone']) {
  const html = read(`t/${id}/index.html`);
  const m = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  assert.ok(m, `${id}: JSON-LD present`);
  const j = JSON.parse(m[1]);
  assert.equal(j['@context'], 'https://schema.org');
  // the one fixed theme script is expected; any other script tag still fails
  assert.equal((html.replace('<script src="/theme.js"></script>', '').match(/<script/g) ?? []).length, 1, `${id}: only the JSON-LD script`);
}
assert.equal(JSON.parse(read('t/good/index.html').match(/ld\+json">(.*?)<\/script>/s)[1])['@type'], 'SoftwareApplication');
assert.equal(JSON.parse(read('t/paper-one/index.html').match(/ld\+json">(.*?)<\/script>/s)[1])['@type'], 'ScholarlyArticle');
assert.ok(read('t/good/index.html').includes('<link rel="canonical" href="https://ssarsenal.vercel.app/t/good/">'));
assert.ok(read('t/gone/index.html').includes('noindex'), 'shut-down entries are noindex');

const sm = read('sitemap.xml');
assert.ok(sm.includes('/t/good/') && sm.includes('/c/build/') && !sm.includes('/t/gone/') && !sm.includes('Bad_Id'), 'sitemap lists live pages only');
assert.ok(read('feed.xml').includes('<title>Good Tool</title>') && !read('feed.xml').includes('<script'), 'feed lists entries, escaped');
assert.ok(read('c/index.html').includes('/c/build/'));
console.log('build-pages.test.mjs: all assertions passed');
