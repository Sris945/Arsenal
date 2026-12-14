// Splits a reviewed batch (a JSON array of records) into data/records/<id>.json, one file per record.
// Usage: node scripts/import-batch.mjs <batch.json> [verified-date]
// Adds verified + trust defaults, defaults a missing cost to "unknown" (never guessed), and never overwrites an existing record.
// Validation happens in build-data.mjs, so a bad record fails the build with a clear message.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = JSON.parse(readFileSync(resolve(process.argv[2]), 'utf8'));
const verified = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const dir = `${root}/data/records`;
mkdirSync(dir, { recursive: true });

let wrote = 0;
for (const r of batch) {
  const rec = { ...r, cost: r.cost ?? 'unknown', verified: r.verified ?? verified, trust: r.trust ?? 'listed' };
  const file = `${dir}/${rec.id}.json`;
  if (existsSync(file)) { console.log(`skipped (exists): ${rec.id}`); continue; }
  writeFileSync(file, JSON.stringify(rec, null, 2) + '\n');
  wrote++;
}
console.log(`wrote ${wrote} of ${batch.length} records to data/records/`);
