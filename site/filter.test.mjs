// Run: node site/filter.test.mjs
import assert from 'node:assert/strict';
import { safeUrl, matches, parseHash, buildHash, cleanItem, rank, buildRecord, newFileUrl } from './filter.js';
import { validateRecord } from '../scripts/validate-record.mjs';

// links: only http(s) survives
assert.equal(safeUrl('https://example.com/a'), 'https://example.com/a');
assert.equal(safeUrl('javascript:alert(1)'), null);
assert.equal(safeUrl('data:text/html,<script>1</script>'), null);
assert.equal(safeUrl('not a url'), null);

// search: every word must match somewhere; filters combine
const item = { id: 'a', name: 'n8n', what: 'Workflow automation', desc: 'Self-host it', tags: ['automation', 'agents'], cat: 'build', group: 'Automation', cost: 'source-available', verified: '2026-12-01' };
assert.ok(matches(item, { q: '', c: '', cost: '', v: false }));
assert.ok(matches(item, { q: 'workflow agents', c: 'build', cost: 'source-available', v: true }));
assert.ok(!matches(item, { q: 'workflow zzz', c: '', cost: '', v: false }));
assert.ok(!matches(item, { q: '', c: 'ui', cost: '', v: false }));
assert.ok(!matches({ ...item, verified: null }, { q: '', c: '', cost: '', v: true }));

// ranking: name beats tag beats description-only; no query means no ranking
assert.ok(rank({ name: 'Vite', tags: [] }, 'vite') > rank({ name: 'Other', tags: ['vite'] }, 'vite'));
assert.ok(rank({ name: 'Other', tags: ['vite'] }, 'vite') > rank({ name: 'Other', tags: [] }, 'vite'));
assert.ok(rank({ name: 'Vitest', tags: [] }, 'vite') > rank({ name: 'The vite kit', tags: [] }, 'vite'));
assert.equal(rank({ name: 'Vite' }, ''), 0);

// "Add yours" form: what it builds must pass the same validator the pull request gate uses
const cols2 = { build: 'Build', ui: 'UI & Design' };
const form = { name: ' My  Tool! ', cat: 'build', group: 'Dev tooling', kind: 'tool', url: 'https://example.com/', what: 'Does a useful thing for developers daily.', why: 'Reach for it when you need that useful thing quickly.\nSecond line.', cost: 'unknown', status: 'active', tags: 'Alpha, beta  gamma', source: '' };
const built = buildRecord(form, cols2, '2026-12-14');
assert.ok(built.rec, JSON.stringify(built.errors));
assert.equal(built.rec.id, 'my-tool');
assert.deepEqual(built.rec.tags, ['alpha', 'beta', 'gamma']);
assert.equal(built.rec.source, 'https://example.com/', 'source defaults to the link');
assert.ok(!built.rec.why.includes('\n'), 'newlines collapse so the validator accepts it');
assert.deepEqual(validateRecord(built.rec, 'my-tool.json', cols2, '2026-12-14'), []);
for (const [k, v] of [['name', ''], ['cat', 'nope'], ['group', 'x'], ['kind', 'paper'], ['url', 'http://insecure.example'], ['url', 'javascript:alert(1)'], ['what', 'too short'], ['why', 'y'.repeat(301)], ['cost', 'cheap'], ['status', 'x'], ['tags', 'one'], ['tags', 'a b c d e f'], ['tags', 'ok Bad!word'], ['source', 'ftp://x.example']]) {
  assert.ok(buildRecord({ ...form, [k]: v }, cols2).errors?.[k], `${k}=${v} should be rejected`);
}
// the GitHub link carries the file name and the exact JSON, and nothing else
const link = new URL(newFileUrl('Sris945/Arsenal', built.rec));
assert.equal(link.origin + link.pathname, 'https://github.com/Sris945/Arsenal/new/main/data/records');
assert.equal(link.searchParams.get('filename'), 'my-tool.json');
assert.deepEqual(JSON.parse(link.searchParams.get('value')), built.rec);

// hash: round trip, and junk input does not throw
const f = { q: 'react hooks', c: 'ui', cost: 'free', v: true };
assert.deepEqual(parseHash(buildHash(f)), f);
assert.equal(buildHash({ q: '', c: '', cost: '', v: false }), '');
assert.deepEqual(parseHash('#%%%'), { q: '', c: '', cost: '', v: false });

// visitor input: validated, bounded, never keeps a script URL
const cols = { build: 'Build', ui: 'UI & Design' };
const ok = cleanItem({ name: ' Tool ', desc: 'Does a thing', cat: 'build', url: 'https://x.dev', tags: 'A  B' }, cols);
assert.equal(ok.name, 'Tool');
assert.deepEqual(ok.tags, ['a', 'b']);
assert.equal(ok.from, 'user');
assert.equal(cleanItem({ name: 'x', desc: 'y', cat: 'build', url: 'javascript:alert(1)' }, cols), null);
assert.equal(cleanItem({ name: 'x', desc: 'y', cat: 'build', url: 'http://insecure.example' }, cols), null);
assert.equal(cleanItem({ name: 'x', desc: 'y', cat: 'nope' }, cols), null);
assert.equal(cleanItem({ name: '', desc: 'y', cat: 'build' }, cols), null);
assert.equal(cleanItem({ name: 'x', desc: 'y', cat: '__proto__' }, cols), null);
assert.equal(cleanItem(null, cols), null);
assert.equal(cleanItem({ name: 'x'.repeat(500), desc: 'y', cat: 'build' }, cols).name.length, 80);

console.log('filter.test.mjs: all assertions passed');
