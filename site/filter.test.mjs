// Run: node site/filter.test.mjs
import assert from 'node:assert/strict';
import { safeUrl, matches, parseHash, buildHash, cleanItem, rank } from './filter.js';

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
