// Parses arsenal_master_*.md into data/arsenal.json. Usage: node scripts/build-data.mjs [master.md] [out.json]
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { validateRecord, canon } from './validate-record.mjs';
import { COSTS } from '../site/filter.js';

const root = resolve(import.meta.dirname, '..');
const src = resolve(process.argv[2] ?? `${root}/arsenal_master_2026-10.md`);
const out = resolve(process.argv[3] ?? `${root}/data/arsenal.json`);

// master heading -> site category id
const CATS = [
  [/^my tool stack/i, 'build'],
  [/^ai platform/i, 'ai'],
  [/^open source/i, 'oss'],
  [/^ml \/ ai research|^science/i, 'research'],
  [/^security/i, 'security'],
  [/^learning/i, 'learning'],
  [/^productivity/i, 'life'],
  [/^entertainment/i, 'saves'],
];
const catId = (h) => CATS.find(([re]) => re.test(h.trim()))?.[1];

const PART = { 'PAGE SNAPSHOT': 'snapshot', 'RESEARCHED ADDITIONS': 'added', 'RESEARCH NOTE PRINCIPLES': 'principle', 'EXISTING / UPDATE-ONLY RECORDS': 'existing' };
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const FIELD = /^\*\*(Link|Additional links|Description|Tags|Note \/ Source|Note|Subcategory \/ Type|Subcategory|Category):\*\*\s*(.*)$/;

const records = [], existing = [], problems = [], warnings = [], noUrlOk = new Set();
let part = null, cat = null, sub = null, cur = null, lastKey = null;

const flush = () => { if (cur) records.push(cur); cur = null; lastKey = null; };
const begin = (name, from) => { flush(); cur = { name: name.trim(), src: from, cat, sub, f: {} }; };

for (const raw of readFileSync(src, 'utf8').split(/\r?\n/)) {
  const h = raw.match(/^(#{1,4}) (.+)$/);
  if (h) {
    const [, hashes, text] = h, level = hashes.length;
    if (level === 1) { flush(); part = PART[text.trim()] ?? null; cat = sub = null; continue; }
    if (!part) continue;
    if (part === 'existing') { if (level === 2) existing.push(text.trim()); continue; }
    if (part === 'principle') { if (level === 2) begin(text, 'principle'); continue; }
    if (level === 2) { flush(); cat = catId(text); sub = null; if (!cat) problems.push(`unknown category heading: ${text}`); continue; }
    if (part === 'snapshot' && level === 3) { flush(); sub = text.trim(); continue; }
    if ((part === 'snapshot' && level === 4) || (part === 'added' && level === 3)) begin(text, part);
    continue;
  }
  if (!cur) continue;
  if (raw.trim() === '---') { flush(); continue; }
  const m = raw.match(FIELD);
  if (m) { lastKey = m[1]; cur.f[lastKey] = m[2].trim(); }
  else if (raw.trim() && lastKey) cur.f[lastKey] += ' ' + raw.trim();
}
flush();

// shape, dedupe by normalized name and canonical URL
const seenName = new Map(), seenUrl = new Map(), items = [], dupes = [];
for (const r of records) {
  const f = r.f;
  let c = r.cat, s = f['Subcategory / Type'] ?? f.Subcategory ?? r.sub ?? '';
  if (r.src === 'principle') c = catId(f.Category ?? '');
  const tags = (f.Tags ?? '').split(/\s+/).filter(Boolean).map((t) => t.toLowerCase());
  if (/^hidden gem$/i.test(s)) { s = 'AI Platform'; tags.push('hidden-gem'); }
  // a bare platform root ("https://github.com/") is a placeholder, not a link: drop it and flag it
  const bare = (u) => /^https?:\/\/(www\.)?(github|gitlab|x|twitter|instagram|youtube|reddit|linkedin|facebook)\.com\/?$/.test(u ?? '');
  const links = [f.Link, ...(f['Additional links'] ?? '').split(/\s*·\s*/)].filter((u) => /^https?:\/\//.test(u ?? '') && !bare(u));
  if (bare(f.Link)) warnings.push(`placeholder link, needs a real URL: ${r.name}`);
  if (/^no public link/i.test(f.Link ?? '')) noUrlOk.add(slug(r.name));
  const item = {
    id: slug(r.name), name: r.name, cat: c, sub: s, url: links[0] ?? null,
    links: [...new Set(links)], desc: f.Description ?? '', tags: [...new Set(tags)],
    note: f['Note / Source'] ?? f.Note ?? '', from: r.src,
  };
  const prev = seenName.get(item.id) ?? (item.url && seenUrl.get(canon(item.url)));
  if (prev) { prev.tags = [...new Set([...prev.tags, ...item.tags])]; dupes.push(`${item.name} (${item.from}) duplicates ${prev.name} (${prev.from})`); continue; }
  seenName.set(item.id, item); if (item.url) seenUrl.set(canon(item.url), item);
  items.push(item);
}

// corrections that survive rebuilds (data/overrides.json: id -> fields); an unknown id is a problem
const ovPath = `${root}/data/overrides.json`;
const overrides = existsSync(ovPath) ? JSON.parse(readFileSync(ovPath, 'utf8')) : {};
for (const [id, patch] of Object.entries(overrides)) {
  const i = items.find((x) => x.id === id);
  if (!i) { problems.push(`override for unknown id: ${id}`); continue; }
  const old = i.url;
  Object.assign(i, patch);
  if (patch.url) i.links = [patch.url, ...i.links.filter((u) => u !== patch.url && u !== old)];
}

// an override can change a link after the first dedupe pass: re-key the index so a record cannot slip in under the corrected link
seenUrl.clear(); for (const i of items) if (i.url) seenUrl.set(canon(i.url), i);

// taxonomy: every record gets a collection (cat) and a group; unmapped or unknown ids are problems
const tax = JSON.parse(readFileSync(`${root}/data/taxonomy.json`, 'utf8'));
const placed = new Map();
for (const [key, ids] of Object.entries(tax.groups)) {
  const [col, group] = key.split('/');
  if (!tax.collections[col]) problems.push(`taxonomy: unknown collection in "${key}"`);
  for (const id of ids) {
    if (placed.has(id)) problems.push(`taxonomy: ${id} listed twice`);
    placed.set(id, { cat: col, group });
  }
}
for (const i of items) {
  const p = placed.get(i.id);
  if (!p) { problems.push(`taxonomy: unmapped record ${i.id}`); continue; }
  i.kind = i.sub; i.cat = p.cat; i.group = p.group; delete i.sub; // kind keeps the original free-text label
}
for (const id of placed.keys()) if (!seenName.has(id)) problems.push(`taxonomy: unknown id ${id}`);

// one file per record (data/records/<id>.json): the format contributors submit. Validated here, then merged like any other item.
const recDir = `${root}/data/records`;
for (const file of existsSync(recDir) ? readdirSync(recDir).filter((f) => f.endsWith('.json')).sort() : []) {
  let rec;
  try { rec = JSON.parse(readFileSync(`${recDir}/${file}`, 'utf8')); } catch { problems.push(`${file}: not valid JSON`); continue; }
  const errs = validateRecord(rec, file, tax.collections);
  if (errs.length) { problems.push(...errs); continue; }
  const dup = seenName.get(rec.id) ?? seenUrl.get(canon(rec.url));
  if (dup) { problems.push(`${file}: duplicates "${dup.name}" (${dup.id}), same id or link`); continue; }
  const item = { ...rec, desc: rec.why, links: [...new Set([rec.url, ...(rec.links ?? [])])], from: 'record', trust: rec.trust ?? 'listed' };
  seenName.set(item.id, item); seenUrl.set(canon(item.url), item); items.push(item);
}

// enrichment: agent facts (pilot + web) then GitHub facts; GitHub wins on license/status because it is deterministic
const readJson = (p, d) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : d);
const webFile = readJson(`${root}/data/enrich-web.json`, { fetched: null, records: [] });
const web = new Map([...readJson(`${root}/data/enrich-pilot.json`, []), ...webFile.records].map((r) => [r.id, r]));
const gh = readJson(`${root}/data/github.json`, {});
const icons = readJson(`${root}/data/icon-map.json`, {});
const ghKey = (u) => u?.match(/^https?:\/\/(?:www\.)?github\.com\/(?!(?:orgs|topics|sponsors|marketplace|settings|features|collections|users)\/)([^/\s]+)\/([^/\s#?]+)/i)?.slice(1).join('/').replace(/\.git$/, '').toLowerCase();
const cutoff = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
const STATUS = new Set(['active', 'stale', 'archived', 'unclear', 'renamed', 'shut-down']);
for (const i of items) {
  const w = web.get(i.id);
  if (w && !w.blocked) {
    Object.assign(i, { what: w.what, why: w.why, cost: w.cost, price: w.price_note, license: w.license, status: w.status, platforms: w.platforms, install: w.install, also: w.also?.length ? w.also : undefined });
    i.verified = webFile.fetched;
  }
  const g = i.links.map((u) => gh[ghKey(u)]).find((x) => x?.pushed);
  if (g) {
    // NOASSERTION means GitHub could not classify the licence (several licences, or a custom one). It is NOT evidence of a custom licence:
    // keep whatever an agent read from the repo, and set the label by hand in data/pricing.json where a licence really is non-OSI.
    if (g.license === 'NOASSERTION') i.license ??= 'see repository';
    else if (g.license) { i.license = g.license; if (!i.cost || i.cost === 'unknown') i.cost = 'open-source'; }
    if (!['renamed', 'shut-down'].includes(i.status)) i.status = g.archived ? 'archived' : g.pushed >= cutoff ? 'active' : 'stale';
    i.lastPush = g.pushed; i.stars = g.stars; i.verified = g.fetched;
  }
}
// prices read from a pricing page (data/pricing.json: id -> { cost, price, source, checked }); applied last, so it beats older agent passes
const pricing = readJson(`${root}/data/pricing.json`, {});
for (const [id, p] of Object.entries(pricing)) {
  const i = items.find((x) => x.id === id);
  if (!i) { warnings.push(`pricing.json lists unknown id: ${id}`); continue; }
  if (!Object.hasOwn(COSTS, p.cost)) { problems.push(`pricing.json bad cost for ${id}: ${p.cost}`); continue; }
  i.cost = p.cost; if (p.price) i.price = String(p.price).slice(0, 80); if (p.license) i.license = String(p.license).slice(0, 40);
}
// Fallbacks keep every card renderable without inventing facts: headline from the repo description or the first
// sentence of the user's own note; cost "unknown" and status "unclear" are honest values. `verified` stays null until
// an agent or the GitHub API actually read the source, and the UI shows an "unverified" badge for those.
const EXEMPT = new Set(['research', 'learning', 'life', 'saves']); // papers, patents, principles, saves: cost/status do not apply
for (const i of items) {
  const g = i.links.map((u) => gh[ghKey(u)]).find((x) => x?.desc);
  i.what ??= g?.desc ?? i.desc.split(/(?<=[.!?])\s/)[0].slice(0, 200);
  if (!EXEMPT.has(i.cat)) { i.cost ??= 'unknown'; i.status ??= 'unclear'; }
  i.verified ??= null;
  if (icons[i.id]) i.icon = icons[i.id]; // file stem in site/icons (taste-skill logos set, see scripts/icons-map.mjs)
  // notes are shown only when they are provenance; maintainer instructions and stale dates stay out of the public data
  i.note = (i.note ?? '').replace(/\s*·\s*Updated\s+[\d/.-]+\s*$/i, '').trim();
  i.note = i.note.split(/(?<=[a-z0-9K%])\.\s+(?=[A-Z])/)[0].replace(/\.$/, ''); // first sentence only: the rest is usually an instruction
  if (!/^(source|via|from|moved|renamed)\b/i.test(i.note) || /\.txt\b|live (arsenal )?page/i.test(i.note)) delete i.note;
  if (i.status &&!STATUS.has(i.status)) problems.push(`bad status "${i.status}": ${i.id}`);
}
const unverified = items.filter((i) => !EXEMPT.has(i.cat) && !i.verified);

// validation
for (const i of items) {
  if (!i.name || !i.cat || !i.desc) problems.push(`incomplete: ${i.name || '(no name)'}`);
  if (i.from !== 'principle' && !i.url && !noUrlOk.has(i.id) && !warnings.some((w) => w.endsWith(i.name))) problems.push(`no URL: ${i.name}`);
}
for (const e of existing) if (!seenName.has(slug(e)) && !seenName.has(slug(e.replace(/\s*\(.*\)/, '')))) problems.push(`update-only record missing from data: ${e}`);

const count = (k) => items.reduce((a, i) => ((a[i[k]] = (a[i[k]] ?? 0) + 1), a), {});
const n = (k) => records.filter((r) => r.src === k).length;
// no record may vanish silently: every parsed record is either an item or a reported merge
assert.equal(records.length, items.filter((i) => i.from !== 'record').length + dupes.length, `records lost: parsed ${records.length}, items ${items.length}, merged ${dupes.length}`);
for (const s of ['snapshot', 'added', 'principle']) assert.ok(n(s) > 0, `no ${s} records parsed: is the md heading format intact?`);

// approved removals (data/removed.json: id -> reason) move to data/archive.json; delete the id there to restore
const removed = existsSync(`${root}/data/removed.json`) ? JSON.parse(readFileSync(`${root}/data/removed.json`, 'utf8')) : {};
for (const id of Object.keys(removed)) if (!items.some((i) => i.id === id)) problems.push(`removed.json lists unknown id: ${id}`);
const kept = items.filter((i) => !removed[i.id]);
const archived = items.filter((i) => removed[i.id]).map((i) => ({ ...i, removedReason: removed[i.id] }));
const today = new Date().toISOString().slice(0, 10);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generated: today, collections: tax.collections, items: kept }, null, 1));
writeFileSync(`${root}/data/archive.json`, JSON.stringify({ generated: today, items: archived }, null, 1));
mkdirSync(`${root}/site/data`, { recursive: true }); // the folder you deploy carries its own copy
writeFileSync(`${root}/site/data/arsenal.json`, JSON.stringify({ generated: today, collections: tax.collections, items: kept }));
console.log(`parsed ${records.length}, kept ${kept.length}, archived ${archived.length}, wrote ${out}`);
console.log('by category:', count('cat'), '\nby source:', count('from'));
console.log(`duplicates merged (${dupes.length}):`, dupes.length ? '\n  ' + dupes.join('\n  ') : 'none');
const inScope = items.filter((i) => !EXEMPT.has(i.cat)).length;
console.log(`verified from a source: ${inScope - unverified.length} of ${inScope} in-scope records; unverified: ${unverified.map((i) => i.id).join(', ')}`);
console.log(`cost unknown: ${items.filter((i) => i.cost === 'unknown').length}; status unclear: ${items.filter((i) => i.status === 'unclear').length}; removal candidates: ${[...web.values()].filter((r) => r.removal_candidate).map((r) => r.id).join(', ') || 'none'}`);
console.log(`warnings (${warnings.length}):`, warnings.length ? '\n  ' + warnings.join('\n  ') : 'none');
console.log(`problems (${problems.length}):`, problems.length ? '\n  ' + problems.join('\n  ') : 'none');
process.exitCode = problems.length ? 1 : 0;
