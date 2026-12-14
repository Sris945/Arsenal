// Pure logic (no DOM), so it can be tested in node: filter.test.mjs

export const COSTS = {
  free: 'Free', freemium: 'Freemium', paid: 'Paid', 'open-source': 'Open source',
  'source-available': 'Source-available', unknown: 'Pricing not stated',
};
export const STATUSES = {
  active: 'Active', stale: 'Stale', archived: 'Archived', renamed: 'Renamed',
  'shut-down': 'Shut down', unclear: 'Status unclear',
};
export const PLATFORMS = {
  web: 'Web', desktop: 'Desktop', cli: 'CLI', vscode: 'VS Code', mcp: 'MCP', api: 'API', mobile: 'Mobile', 'self-host': 'Self-host',
};

// one list for the site form and for scripts/validate-record.mjs, so they cannot drift apart
export const KINDS = ['tool', 'library', 'framework', 'skill', 'plugin', 'mcp', 'agent', 'service', 'paper', 'doc', 'guide', 'course', 'dataset', 'cheatsheet', 'spec', 'reference'];

// Only http(s) links are ever rendered; javascript:, data: and the rest return null.
export function safeUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : null;
  } catch { return null; }
}

const haystack = (i) => [i.name, i.what, i.desc, i.note, i.group, i.kind, ...(i.tags ?? []), ...(i.also ?? [])].join(' ').toLowerCase();

// f = { q, c (collection id), cost, v (verified only) }; every search word must appear somewhere
export function matches(i, f) {
  if (f.c && i.cat !== f.c) return false;
  if (f.cost && i.cost !== f.cost) return false;
  if (f.v && !i.verified) return false;
  const words = (f.q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const h = haystack(i);
  return words.every((w) => h.includes(w));
}

// Higher = better match, so a name hit lists before a description hit. 0 when there is no query. Sorting is stable, so ties keep catalogue order.
export function rank(i, q) {
  const words = (q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const name = String(i.name ?? '').toLowerCase(), tags = (i.tags ?? []).join(' ').toLowerCase();
  return words.reduce((s, w) => s + (name.startsWith(w) ? 4 : name.includes(w) ? 3 : tags.includes(w) ? 2 : 0), 0);
}

export function parseHash(hash) {
  const p = new URLSearchParams(String(hash).replace(/^#/, ''));
  return { q: p.get('q') ?? '', c: p.get('c') ?? '', cost: p.get('cost') ?? '', v: p.get('v') === '1' };
}

export function buildHash(f) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.c) p.set('c', f.c);
  if (f.cost) p.set('cost', f.cost);
  if (f.v) p.set('v', '1');
  const s = p.toString();
  return s ? `#${s}` : '';
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

// Turns the "Add an item" form into a catalogue record using the same limits as scripts/validate-record.mjs.
// Returns { rec } or { errors: { fieldName: message } }. Papers are left to hand-written pull requests (they need authors and a year).
const ID_OK = /^[a-z0-9][a-z0-9-]{1,59}$/, TAG_OK = /^[a-z0-9][a-z0-9.+-]{0,29}$/;
export function buildRecord(fd, collections, today = new Date().toISOString().slice(0, 10)) {
  const one = (v) => String(v ?? '').replace(/\s+/g, ' ').trim(); // a pasted newline would be rejected by the validator
  const e = {}, name = one(fd.name), group = one(fd.group), url = one(fd.url), what = one(fd.what), why = one(fd.why);
  const source = one(fd.source) || url, tags = [...new Set(one(fd.tags).toLowerCase().split(/[\s,]+/).filter(Boolean))];
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const https = (u) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
  if (!name || name.length > 80 || !ID_OK.test(id)) e.name = 'Write the name (up to 80 characters, with letters or digits).';
  if (!Object.hasOwn(collections, fd.cat)) e.cat = 'Choose a collection.';
  if (group.length < 2 || group.length > 40) e.group = 'Name the group, such as "Dev tooling" (2 to 40 characters).';
  if (!KINDS.includes(fd.kind) || fd.kind === 'paper') e.kind = 'Choose what kind of thing it is.';
  if (!https(url) || url.length > 500) e.url = 'Write a full link that starts with https://';
  if (what.length < 20 || what.length > 200) e.what = `Say what it is in one line, 20 to 200 characters (now ${what.length}).`;
  if (why.length < 20 || why.length > 300) e.why = `Say when you would reach for it, 20 to 300 characters (now ${why.length}).`;
  if (!Object.hasOwn(COSTS, fd.cost)) e.cost = 'Choose the cost. Use "Pricing not stated" if the page does not say.';
  if (!Object.hasOwn(STATUSES, fd.status)) e.status = 'Choose the status.';
  if (tags.length < 2 || tags.length > 5 || !tags.every((t) => TAG_OK.test(t))) e.tags = 'Give 2 to 5 tags: lowercase words, separated by spaces.';
  if (!https(source)) e.source = 'The source must be a full https:// link (leave it empty to use the link above).';
  if (Object.keys(e).length) return { errors: e };
  return { rec: { id, name, cat: fd.cat, group, kind: fd.kind, url, what, why, cost: fd.cost, status: fd.status, tags, source, verified: today } };
}

// GitHub opens its "create new file" page with the file name and contents filled in; for a visitor it forks the repo and then offers "Create pull request".
export const newFileUrl = (repo, rec) =>
  `https://github.com/${repo}/new/main/data/records?filename=${encodeURIComponent(rec.id)}.json&value=${encodeURIComponent(`${JSON.stringify(rec, null, 2)}\n`)}`;

// Validates anything a visitor adds or imports; returns a clean item or null. `id` keeps an existing id.
export function cleanItem(raw, collections, id) {
  if (!raw || typeof raw !== 'object') return null;
  const s = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const name = s(raw.name, 80), desc = s(raw.desc, 600), cat = s(raw.cat, 20);
  if (!name || !desc || !Object.hasOwn(collections, cat)) return null;
  const url = s(raw.url, 500) ? safeUrl(s(raw.url, 500)) : null;
  if (s(raw.url, 500) && (!url || !url.startsWith('https://'))) return null; // visitors may only add https links
  const tagText = Array.isArray(raw.tags) ? raw.tags.join(' ') : raw.tags;
  const tags = s(tagText, 120).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  return {
    id: id ?? `user-${slug(name)}-${Math.random().toString(36).slice(2, 8)}`,
    name, cat, group: s(raw.group, 40) || 'My additions', url, links: url ? [url] : [],
    desc, what: desc.slice(0, 200), tags, note: s(raw.note, 200),
    cost: 'unknown', status: 'unclear', verified: null, from: 'user',
  };
}
