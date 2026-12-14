// Checks every record's primary URL; GitHub repos also get archived/last-push. Usage: node scripts/check-links.mjs
// Verdicts: ok | dead (404/410/DNS) | blocked (bot wall, unknown) | error (timeout/5xx twice, unknown)
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const { items } = JSON.parse(readFileSync(`${root}/data/arsenal.json`, 'utf8'));
const UA = { 'user-agent': 'arsenal-linkcheck/1.0' };
const GH = /^https?:\/\/(?:www\.)?github\.com\/(?!(?:orgs|topics|sponsors|marketplace|settings|features|collections|users)\/)([^/\s]+)\/([^/\s#?]+)/i;

export const classify = (status, err) => {
  // EAI_AGAIN is a temporary resolver failure, not proof the site is gone
  if (err) return (err.cause?.code ?? err.code) === 'ENOTFOUND' ? 'dead' : 'error';
  if (status < 400) return 'ok';
  if (status === 404 || status === 410) return 'dead';
  if ([401, 403, 405, 429, 999].includes(status)) return 'blocked';
  return 'error';
};
assert.equal(classify(200), 'ok');
assert.equal(classify(404), 'dead');
assert.equal(classify(403), 'blocked');
assert.equal(classify(503), 'error');
assert.equal(classify(0, { cause: { code: 'ENOTFOUND' } }), 'dead');
assert.equal(classify(0, { cause: { code: 'EAI_AGAIN' } }), 'error');
assert.ok(GH.test('https://github.com/a/b') && !GH.test('https://github.com/orgs/x/people'));

async function probe(url) {
  try {
    const r = await fetch(url, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    r.body?.cancel(); // only the status is needed; free the socket
    return { status: r.status, finalUrl: r.url, verdict: classify(r.status) };
  } catch (e) {
    return { status: 0, finalUrl: url, verdict: classify(0, e), err: String(e.cause?.code ?? e.message) };
  }
}

async function ghInfo(url) {
  const m = url.match(GH);
  if (!m) return null;
  try {
    const r = await fetch(`https://api.github.com/repos/${m[1]}/${m[2].replace(/\.git$/, '')}`, { headers: { ...UA, accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) });
    if (r.status === 404) return { missing: true };
    if (!r.ok) return { apiStatus: r.status }; // rate-limited or blocked: unknown, not stale
    const j = await r.json();
    return { archived: j.archived, pushed: j.pushed_at?.slice(0, 10), stars: j.stargazers_count };
  } catch (e) { return { apiError: String(e.cause?.code ?? e.message) }; }
}

async function check(item) {
  let res = await probe(item.url);
  if (res.verdict === 'dead' || res.verdict === 'error') { await new Promise((r) => setTimeout(r, 3000)); res = await probe(item.url); }
  return { id: item.id, name: item.name, url: item.url, ...res };
}

const todo = items.filter((i) => i.url), results = [];
let next = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (next < todo.length) results.push(await check(todo[next++])); }));
// GitHub throttles parallel calls (secondary limit), so repos are looked up one at a time
for (const r of results) {
  if (!GH.test(r.url)) continue;
  r.gh = await ghInfo(r.url); // always stored, so a failed lookup is visible in the file
  await new Promise((s) => setTimeout(s, 700));
}
results.sort((a, b) => a.name.localeCompare(b.name));
assert.equal(results.length, todo.length, 'some records were not checked');

const host = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return null; } };
for (const r of results) r.hostChanged = host(r.finalUrl) !== host(r.url);
const ghFailed = results.filter((r) => r.gh?.apiStatus || r.gh?.apiError);
const unknown = results.filter((r) => r.verdict === 'blocked' || r.verdict === 'error');
const dead = results.filter((r) => r.verdict === 'dead');
// a dead ratio this high means the network failed, not the sites: refuse to overwrite the last good file
const implausible = dead.length + unknown.length > results.length * 0.3;
const complete = !ghFailed.length && !implausible;
const file = `${root}/data/linkcheck.json`;
if (implausible) console.error(`REFUSING to write ${file}: ${dead.length} dead + ${unknown.length} unknown of ${results.length} looks like a network problem`);
else { writeFileSync(`${file}.tmp`, JSON.stringify({ checked: new Date().toISOString().slice(0, 10), complete, unknownCount: unknown.length, results }, null, 1)); renameSync(`${file}.tmp`, file); }

const tally = results.reduce((a, r) => ((a[r.verdict] = (a[r.verdict] ?? 0) + 1), a), {});
const cutoff = new Date(Date.now() - 24 * 30.44 * 864e5).toISOString().slice(0, 10);
console.log(`checked ${results.length} of ${items.length} records (${items.length - todo.length} have no URL)`, tally);
for (const r of results) {
  const why = [];
  if (r.verdict === 'dead') why.push(`dead (${r.status || r.err})`);
  if (r.gh?.missing) why.push('GitHub repo not found');
  if (r.gh?.archived) why.push('repo archived');
  if (r.gh?.pushed && r.gh.pushed < cutoff) why.push(`last push ${r.gh.pushed}`);
  if (r.gh?.apiStatus || r.gh?.apiError) why.push('GitHub check FAILED, staleness unknown');
  if (r.hostChanged && r.verdict === 'ok') why.push(`redirects to ${host(r.finalUrl)}`);
  if (why.length) console.log(`  ${r.name}: ${why.join('; ')}`);
}
console.log(`unknown (bot wall or timeout, not counted as dead): ${unknown.length}`, unknown.map((r) => r.name).join(', '));
process.exitCode = complete ? 0 : 1;
