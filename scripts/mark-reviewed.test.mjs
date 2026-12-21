import assert from 'node:assert/strict';
import { mark } from './mark-reviewed.mjs';

const rec = { id: 'x', name: 'X', trust: 'listed', verified: '2026-01-01', cost: 'free', tags: ['a', 'b'] };
const out = mark(rec, 'reviewed', '2026-12-21');
assert.equal(out.trust, 'reviewed');
assert.equal(out.verified, '2026-12-21');
assert.deepEqual(Object.keys(out), Object.keys(rec), 'no field added, removed or reordered'); // keeps the file diff to two lines
assert.equal(out.cost, 'free'); // nothing else is touched
assert.equal(rec.trust, 'listed', 'input is not mutated');
assert.equal(mark({ id: 'y' }, 'flagged', '2026-12-21').trust, 'flagged');
assert.throws(() => mark(rec, 'verified', '2026-12-21'), /--as must be one of/);
console.log('mark-reviewed.test.mjs: all assertions passed');
