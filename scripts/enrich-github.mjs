// Fetches license / last push / archived / stars for every GitHub repo linked from a record.
// Resumable: data/github.json is a cache keyed "owner/repo"; rerun after the hourly rate limit resets.
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const cachePath = `${root}/data/github.json`;
const GH = /^https?:\/\/(?:www\.)?github\.com\/(?!(?:orgs|topics|sponsors|marketplace|settings|features|collections|users)\/)([^/\s]+)\/([^/\s#?]+)/i;
export const repoKey = (u) => { const m = (u ?? '').match(GH); return m ? `${m[1]}/${m[2].replace(/\.git$/, '')}`.toLowerCase() : null; };
assert.equal(repoKey('https://github.com/A/b/tree/main/x'), 'a/b');
assert.equal(repoKey('https://example.com/a/b'), null);
assert.equal(repoKey('https://github.com/orgs/x/people'), null);

const { items } = JSON.parse(readFileSync(`${root}/data/arsenal.json`, 'utf8'));
const repos = new Map(); // key -> record ids that link to it
for (const i of items) for (const u of i.links) { const k = repoKey(u); if (k) repos.set(k, [...new Set([...(repos.get(k) ?? []), i.id])]); }

const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const todo = [...repos.keys()].filter((k) => !cache[k] || cache[k].transient);
let stopped = null;
for (const k of todo) {
  try {
    const r = await fetch(`https://api.github.com/repos/${k}`, { headers: { 'user-agent': 'arsenal-enrich/1.0', accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) });
    if (r.status === 403 || r.status === 429) { stopped = `rate limited (HTTP ${r.status}) before ${k}`; break; }
    if (r.status === 404) cache[k] = { missing: true, fetched: new Date().toISOString().slice(0, 10) };
    else if (!r.ok) cache[k] = { transient: true, apiStatus: r.status };
    else {
      const j = await r.json();
      cache[k] = { license: j.license?.spdx_id ?? null, pushed: j.pushed_at?.slice(0, 10), archived: j.archived, stars: j.stargazers_count, desc: j.description, homepage: j.homepage || null, fetched: new Date().toISOString().slice(0, 10) };
    }
    if (Number(r.headers.get('x-ratelimit-remaining')) <= 2) { stopped = 'hourly quota nearly used'; break; }
  } catch (e) { cache[k] = { transient: true, apiError: String(e.cause?.code ?? e.message) }; }
  await new Promise((s) => setTimeout(s, 700));
}
writeFileSync(`${cachePath}.tmp`, JSON.stringify(cache, null, 1)); renameSync(`${cachePath}.tmp`, cachePath);

const done = [...repos.keys()].filter((k) => cache[k] && !cache[k].transient).length;
console.log(`repos linked from records: ${repos.size}; cached and complete: ${done}; fetched this run: ${todo.length}`);
if (stopped) console.log(`STOPPED: ${stopped}. Rerun after the quota resets; the cache resumes where it left off.`);
const missing = [...repos.keys()].filter((k) => cache[k]?.missing);
if (missing.length) console.log('repos not found (404):', missing.join(', '));
process.exitCode = done === repos.size ? 0 : 1;
