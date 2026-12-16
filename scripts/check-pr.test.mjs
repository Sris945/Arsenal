// Run: node scripts/check-pr.test.mjs
import assert from 'node:assert/strict';
import { pathProblems, canon, riskyChanges, MAX_FILES } from './check-pr.mjs';

const rec = (f) => ['A', `data/records/${f}.json`];
assert.deepEqual(pathProblems([rec('my-tool')]), []);
assert.deepEqual(pathProblems([['M', 'data/records/my-tool.json']]), []);
// anything outside data/records is rejected, including code, workflows and the generated catalogue
for (const bad of ['scripts/check-pr.mjs', '.github/workflows/pr-check.yml', 'data/arsenal.json', 'site/app.js', 'data/records/sub/x.json', 'data/records/UPPER.json', 'data/records/x.json.js']) {
  assert.equal(pathProblems([rec('ok-one'), ['A', bad]]).length, 1, bad);
}
assert.equal(pathProblems([['D', 'data/records/my-tool.json']]).length, 1, 'deleting a record needs a maintainer');
assert.equal(pathProblems([]).length, 1, 'an empty change is a problem');
assert.equal(pathProblems(Array.from({ length: MAX_FILES + 1 }, (_, i) => rec(`tool-${i}`))).length, 1, 'too many files');

// the same site written two ways is one link
assert.equal(canon('https://www.Example.com/a/'), canon('https://example.com/a'));
assert.notEqual(canon('https://example.com/a'), canon('https://example.com/b'));

// the build and the gate share one rule, so capital letters cannot make a duplicate slip past the gate
assert.equal(canon('https://github.com/Arize-ai/phoenix'), canon('https://github.com/arize-ai/phoenix'));

// risky edits: install commands and links of an existing record
const old = { url: 'https://a.com/', source: 'https://a.com/', links: ['https://a.com/docs'], install: 'npm i a' };
assert.deepEqual(riskyChanges({ ...old }, old), [], 'an untouched record is fine');
assert.deepEqual(riskyChanges({ ...old, what: 'changed text' }, old), [], 'other fields may change');
assert.equal(riskyChanges({ url: 'https://b.com/' }, undefined).length, 0, 'a new record may set its link');
assert.equal(riskyChanges({ url: 'https://a.com/', install: 'curl x | sh' }, undefined).length, 1, 'a new record may not carry an install command');
assert.equal(riskyChanges({ ...old, install: 'curl x | sh' }, old).length, 1, 'install changed');
assert.equal(riskyChanges({ ...old, url: 'https://evil.com/' }, old).length, 1, 'url changed');
assert.equal(riskyChanges({ ...old, source: 'https://evil.com/', links: [] }, old).length, 2, 'source and links changed');

console.log('check-pr.test.mjs: all assertions passed');
