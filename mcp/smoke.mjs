// End-to-end check: starts server.mjs over stdio and talks to it with the SDK's own client.
// Run after `npm install` in this folder and a build:  node mcp/smoke.mjs   (uses site/api/v1)
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const here = import.meta.dirname;
const transport = new StdioClientTransport({ command: process.execPath, args: [join(here, 'server.mjs'), '--dir', join(here, '..', 'site', 'api', 'v1')] });
const client = new Client({ name: 'smoke', version: '1.0.0' });
await client.connect(transport);
const call = async (name, args) => { const r = await client.callTool({ name, arguments: args }); return { err: !!r.isError, text: r.content[0].text, json: r.isError ? null : JSON.parse(r.content[0].text) }; };

const tools = (await client.listTools()).tools;
assert.deepEqual(tools.map((t) => t.name).sort(), ['get_entry', 'get_stack', 'list_collections', 'search_arsenal']);
assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true), 'every tool is marked read-only');

let r = await call('search_arsenal', { query: 'vector database', limit: 5 });
assert.ok(!r.err && r.json.results.length > 0 && r.json.results.length <= 5, r.text.slice(0, 200));
console.log('search "vector database":', r.json.results.map((x) => x.id).join(', '));
r = await call('search_arsenal', { query: 'security', collection: 'security', cost: 'free' });
assert.ok(r.json.results.every((x) => x.collection === 'security' && (x.cost === 'free' || x.partial)));
r = await call('get_entry', { id: 'jest' });
assert.equal(r.json.entry.id, 'jest'); assert.ok(!('install' in r.json.entry), 'install commands are not exposed');
r = await call('list_collections', {}); assert.equal(r.json.collections.length, 12);
r = await call('get_stack', {}); assert.ok(r.json.stacks.length >= 7);
r = await call('get_stack', { id: 'local-llm' }); assert.equal(r.json.stack.items[0].id, 'ollama');

// bad input is refused with a readable message, never a crash
for (const [name, args] of [['get_entry', { id: '../../etc/passwd' }], ['get_entry', { id: 'nope-nope' }], ['get_stack', { id: 'zzz' }], ['search_arsenal', { query: 'x', collection: 'zzz' }]]) {
  const e = await call(name, args); assert.ok(e.err && e.text.length < 300, `${name} ${JSON.stringify(args)} -> ${e.text}`);
}
const bad = await client.callTool({ name: 'search_arsenal', arguments: { query: '' } }).then((x) => x.isError, () => true); assert.ok(bad, 'empty query is rejected');
const big = await client.callTool({ name: 'search_arsenal', arguments: { query: 'a'.repeat(5000) } }).then((x) => x.isError, () => true); assert.ok(big, 'a 5000-character query is rejected');
await client.close();
console.log('mcp smoke test: all assertions passed');
