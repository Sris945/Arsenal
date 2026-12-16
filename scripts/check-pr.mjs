// PR gate: a contribution may only add or edit data/records/<id>.json, and every such record must pass the same validation as the build.
// Run from the PR checkout: node <trusted copy>/scripts/check-pr.mjs <base-sha>. The code comes from the trusted (base) copy, so a PR cannot edit its own gate;
// the data is read from the PR tree. Link problems are warnings only: many sites block bots, so a 403 proves nothing.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { validateRecord, canon } from './validate-record.mjs';

const REC = /^data\/records\/([a-z0-9][a-z0-9-]{1,59})\.json$/;
export const MAX_FILES = 10, MAX_BYTES = 6000;
export { canon };

// changes: [[status, path], ...] from `git diff --name-status --no-renames`
export function pathProblems(changes) {
  const p = [];
  if (!changes.length) p.push('no changed files');
  if (changes.length > MAX_FILES) p.push(`${changes.length} files changed; at most ${MAX_FILES} per pull request`);
  for (const [s, f] of changes) {
    if (!REC.test(f)) p.push(`${f}: only data/records/<id>.json may change in a contribution`);
    else if (s !== 'A' && s !== 'M') p.push(`${f}: removing a record needs a maintainer; open an issue instead`);
  }
  return p;
}

// What a stranger must not change silently: where a card sends people, and the command visitors are told to run.
// `base` is the record as it is on main (undefined for a new record). Install commands are added by the maintainer only.
export function riskyChanges(rec, base) {
  const p = [], same = (k) => JSON.stringify(rec[k]) === JSON.stringify(base?.[k]);
  if (!same('install')) p.push('"install" is added or changed by the maintainer only. Remove it (open an issue if the command is missing)');
  if (base) for (const k of ['url', 'links', 'source']) if (!same(k)) p.push(`"${k}" of an existing record changed. A maintainer must review that, so this check stays red until then`);
  return p;
}

async function main(base) {
  const out = execFileSync('git', ['diff', '--name-status', '--no-renames', `${base}...HEAD`], { encoding: 'utf8' });
  const changes = out.split('\n').filter(Boolean).map((l) => l.split('\t'));
  const problems = pathProblems(changes), warnings = [];
  const collections = JSON.parse(readFileSync('data/taxonomy.json', 'utf8')).collections;
  // arsenal.json is rebuilt by hand, so it can lag behind merged records: compare against the record files too
  const recFiles = readdirSync('data/records').filter((f) => f.endsWith('.json'));
  const built = JSON.parse(readFileSync('data/arsenal.json', 'utf8')).items;
  const recs = recFiles.flatMap((f) => { try { return [{ f, r: JSON.parse(readFileSync(`data/records/${f}`, 'utf8')) }]; } catch { return []; } });
  let checked = 0;
  for (const [s, f] of changes) {
    const m = REC.exec(f);
    if (!m || !(s === 'A' || s === 'M') || !existsSync(f)) continue;
    if (statSync(f).size > MAX_BYTES) { problems.push(`${f}: file is larger than ${MAX_BYTES} bytes`); continue; }
    let rec;
    try { rec = JSON.parse(readFileSync(f, 'utf8')); } catch { problems.push(`${f}: not valid JSON`); continue; }
    const errs = validateRecord(rec, `${m[1]}.json`, collections);
    if (errs.length) { problems.push(...errs); continue; }
    let before; try { before = JSON.parse(execFileSync('git', ['show', `${base}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch { /* a new file */ }
    problems.push(...riskyChanges(rec, before).map((m) => `${f}: ${m}`));
    if (rec.trust !== undefined && rec.trust !== 'listed') problems.push(`${f}: trust must be "listed"; only the maintainer sets "reviewed" or "flagged"`);
    const items = [...built, ...recs.filter((x) => x.f !== `${m[1]}.json`).map((x) => x.r)]; // everything except this very file
    const same = items.find((i) => i.id === rec.id), dupUrl = items.find((i) => i.id !== rec.id && canon(i.url) === canon(rec.url));
    if (s === 'A' && same) problems.push(`${f}: id "${rec.id}" already exists; edit that record instead`);
    if (dupUrl) problems.push(`${f}: same link as "${dupUrl.name}" (${dupUrl.id})`);
    try {
      const r = await fetch(rec.url, { headers: { 'user-agent': 'arsenal-pr-check/1.0' }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) warnings.push(`${f}: ${rec.url} answered ${r.status}`);
    } catch (e) { warnings.push(`${f}: could not reach ${rec.url} (${e.cause?.code ?? e.name})`); }
    checked++;
  }
  for (const w of warnings) console.log(`::warning::${w}`);
  for (const e of problems) console.log(`::error::${e}`);
  console.log(problems.length ? `${problems.length} problem(s)` : `ok: ${checked} record(s) passed`);
  process.exit(problems.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) { console.error('usage: check-pr.mjs <base-sha>'); process.exit(2); }
  await main(process.argv[2]);
}
