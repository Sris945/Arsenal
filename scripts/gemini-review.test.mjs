// Tests for scripts/ai-review/gemini.mjs with a fake fetch: no network, no key, no cost.
import assert from 'node:assert/strict';
import { makeGeminiCall, DEFAULT_MODEL } from './ai-review/gemini.mjs';
import { reviewOne, schema } from './ai-review/core.mjs';

const KEY = 'AIza-test-key-123';
const reply = (body, ok = true, status = 200) => async (url, init) => { reply.seen = { url, init }; return { ok, status, json: async () => body }; };
const sch = schema(['build', 'ui']);

// request shape: endpoint, key in a header only, system + user + schema sent as the docs describe
const call = makeGeminiCall({ key: KEY, fetchImpl: reply({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'a', thought: true }, { text: '{"x":' }, { text: '1}' }] } }] }) });
const out = await call('SYS', 'USER', sch);
const { url, init } = reply.seen, body = JSON.parse(init.body);
assert.equal(url, `https://generativelanguage.googleapis.com/v1beta/models/${DEFAULT_MODEL}:generateContent`);
assert.ok(!url.includes(KEY) && !init.body.includes(KEY), 'the key is only ever in the header');
assert.equal(init.headers['x-goog-api-key'], KEY);
assert.equal(init.method, 'POST');
assert.equal(body.systemInstruction.parts[0].text, 'SYS');
assert.equal(body.contents[0].parts[0].text, 'USER');
assert.equal(body.generationConfig.responseMimeType, 'application/json');
assert.deepEqual(body.generationConfig.responseJsonSchema, sch);
assert.deepEqual(out, { stop_reason: 'end_turn', text: '{"x":1}' }); // thought parts are dropped, text parts joined

// stop reasons map to what core.mjs checks
const stop = (b) => makeGeminiCall({ key: KEY, fetchImpl: reply(b) })('s', 'u', sch);
assert.equal((await stop({ candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: '{' }] } }] })).stop_reason, 'max_tokens');
assert.equal((await stop({ candidates: [{ finishReason: 'SAFETY' }] })).stop_reason, 'refusal');
assert.equal((await stop({ promptFeedback: { blockReason: 'OTHER' } })).stop_reason, 'refusal');
assert.deepEqual(await stop({}), { stop_reason: 'end_turn', text: '' }); // empty reply: core.mjs reports "not valid JSON"

// an API error throws with the status only (no body, no key)
const failing = makeGeminiCall({ key: KEY, fetchImpl: async () => ({ ok: false, status: 429, json: async () => ({ error: { message: `quota for ${KEY}` } }) }) });
await assert.rejects(() => failing('s', 'u', sch), (e) => e.message === 'Gemini API returned HTTP 429' && !e.message.includes(KEY));

// end to end through the real reviewOne: a valid verdict passes, a bad one is rejected by core's own validator
const rec = { id: 'newtool', name: 'New Tool', cat: 'build', group: 'Dev tooling', kind: 'tool', url: 'https://newtool.example/', what: 'A tool that does a useful thing for developers.', why: 'Use it when you need that useful thing done.', cost: 'free', status: 'active', tags: ['a', 'b'] };
const verdict = { verdict: 'looks_ok', description_matches_page: 'yes', promotional: false, duplicate_of: '', category_fit: 'good', better_category: '', claims: 'consistent', notes: [] };
const fp = async () => ({ ok: true, text: 'New Tool does a useful thing.' });
const ask = (v) => reviewOne({ rec, items: [], cats: ['build', 'ui'], fetchPage: fp, callModel: makeGeminiCall({ key: KEY, fetchImpl: reply({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(v) }] } }] }) }) });
assert.equal((await ask(verdict)).verdict, 'looks_ok');
assert.match((await ask({ ...verdict, verdict: 'approve_and_merge' })).error, /did not match the schema/);
console.log('gemini-review.test.mjs: all assertions passed');
