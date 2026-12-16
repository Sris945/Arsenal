import assert from 'node:assert/strict';
import { validateRecord } from './validate-record.mjs';

const cols = { agents: 'Agents & skills', research: 'Research' };
const good = {
  id: 'context7', name: 'Context7', cat: 'agents', group: 'MCP servers', kind: 'mcp', url: 'https://context7.com/',
  what: 'An MCP server that gives coding agents current library documentation.', why: 'Use it when an agent keeps writing code against outdated APIs.',
  cost: 'freemium', status: 'active', verified: '2026-12-04', source: 'https://context7.com/', tags: ['mcp', 'docs'],
};
const ok = (r, f = `${r.id}.json`) => validateRecord(r, f, cols, '2026-12-04');

assert.deepEqual(ok(good), [], 'a complete record is valid');
assert.ok(ok({ ...good, url: 'http://context7.com/' }).some((m) => m.includes('url')), 'http links are rejected');
assert.ok(ok({ ...good, url: 'javascript:alert(1)' }).some((m) => m.includes('url')), 'javascript: links are rejected');
assert.ok(ok({ ...good, cat: 'nope' }).some((m) => m.includes('cat')), 'unknown collection');
assert.ok(ok(good, 'other.json').some((m) => m.includes('file name')), 'file name must match id');
assert.ok(ok({ ...good, install: 'npx a\nrm -rf ~' }).some((m) => m.includes('install')), 'a newline in an install command is rejected');
assert.ok(ok({ ...good, url: 'https://a.com/x\n::error::fake' }).some((m) => m.includes('url')), 'a newline in a link is rejected');
assert.ok(ok({ ...good, source: 'https://a.com/\t' }).some((m) => m.includes('source')), 'a tab in a link is rejected');
assert.ok(ok({ ...good, verified: '2027-01-01' }).some((m) => m.includes('verified')), 'future date');
assert.ok(ok({ ...good, tags: ['one'] }).some((m) => m.includes('tags')), 'needs 2-5 tags');
assert.ok(ok({ ...good, surprise: 1 }).some((m) => m.includes('unknown field')), 'unknown fields are rejected');
assert.ok(ok({ ...good, kind: 'paper' }).some((m) => m.includes('authors')), 'a paper needs authors and year');
assert.deepEqual(ok({ ...good, id: 'react', kind: 'paper', cat: 'research', authors: ['A. Author'], year: 2022 }, 'react.json'), [], 'a paper with authors and year is valid');
assert.deepEqual(validateRecord(null, 'x.json', cols), ['x.json: not a JSON object']);
console.log('validate-record.test.mjs: all assertions passed');
