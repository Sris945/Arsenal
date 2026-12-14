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
