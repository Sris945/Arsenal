// Maintainer tool: set the trust label on records you have checked against their source.
// Usage: node scripts/mark-reviewed.mjs <id>... [--as reviewed|listed|flagged] [--date YYYY-MM-DD] [--dry]
// Edits data/records/<id>.json only; it sets "trust" and "verified" and leaves every other field as it was.
// Then run: node scripts/build-data.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateRecord, TRUST } from './validate-record.mjs';

export function mark(rec, as, date) {
  if (!TRUST.includes(as)) throw new Error(`--as must be one of: ${TRUST.join(', ')}`);
  return { ...rec, trust: as, verified: date };
}

function main(argv) {
  const ids = [], opt = { as: 'reviewed', date: new Date().toISOString().slice(0, 10), dry: false };
  for (let n = 0; n < argv.length; n++) {
    if (argv[n] === '--as') opt.as = argv[++n];
    else if (argv[n] === '--date') opt.date = argv[++n];
    else if (argv[n] === '--dry') opt.dry = true;
    else ids.push(argv[n]);
  }
  if (!ids.length) { console.error('usage: node scripts/mark-reviewed.mjs <id>... [--as reviewed|listed|flagged] [--date YYYY-MM-DD] [--dry]'); return 1; }
  const root = resolve(import.meta.dirname, '..');
  const collections = JSON.parse(readFileSync(`${root}/data/taxonomy.json`, 'utf8')).collections;
  const plan = [], errors = [];
  for (const id of ids) {
    const file = `${root}/data/records/${id}.json`;
    if (!existsSync(file)) { errors.push(`${id}: no record file (a legacy entry must be converted to a record first, or the id is wrong)`); continue; }
    let next;
    try { next = mark(JSON.parse(readFileSync(file, 'utf8')), opt.as, opt.date); } catch (e) { errors.push(`${id}: ${e.message}`); continue; }
    const bad = validateRecord(next, `${id}.json`, collections);
    if (bad.length) { errors.push(...bad); continue; }
    plan.push([id, file, next]);
  }
  if (errors.length) { console.error('nothing written:\n  ' + errors.join('\n  ')); return 1; } // all or nothing
  for (const [id, file, next] of plan) { if (!opt.dry) writeFileSync(file, JSON.stringify(next, null, 2) + '\n'); console.log(`${opt.dry ? 'would mark' : 'marked'} ${id} as ${opt.as}, checked ${opt.date}`); }
  if (!opt.dry) console.log('Now run: node scripts/build-data.mjs');
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
