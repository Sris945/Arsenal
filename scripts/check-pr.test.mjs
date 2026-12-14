// Run: node scripts/check-pr.test.mjs
import assert from 'node:assert/strict';
import { pathProblems, canon, MAX_FILES } from './check-pr.mjs';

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

console.log('check-pr.test.mjs: all assertions passed');
