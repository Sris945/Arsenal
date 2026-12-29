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

// Words that mean the same thing for search. A query word matches if it, its singular form, or any word in its group is in the text.
const SYNONYMS = [
  ['db', 'database', 'databases'], ['js', 'javascript'], ['ts', 'typescript'], ['py', 'python'], ['k8s', 'kubernetes'], ['postgres', 'postgresql'],
  ['llm', 'llms', 'language model', 'language models'], ['ai', 'artificial intelligence'], ['ml', 'machine learning'], ['rag', 'retrieval'],
  ['bundler', 'bundle', 'build tool'], ['ci', 'cicd', 'continuous integration', 'pipelines'], ['iac', 'infrastructure as code'],
  ['learn', 'learning', 'course', 'tutorial', 'guide'], ['eval', 'evals', 'evaluation', 'benchmark', 'testing'], ['monitor', 'monitoring', 'observability'],
  ['notes', 'note taking', 'note-taking', 'knowledge base'], ['docs', 'documentation'], ['repo', 'repository'], ['api', 'apis'],
  ['pw', 'password', 'passwords'], ['tts', 'text to speech', 'text-to-speech', 'speech'], ['stt', 'speech to text', 'transcription'],
  ['oss', 'open source', 'open-source'], ['selfhosted', 'self-host', 'self host', 'self-hosted', 'self hosted'], ['vector', 'embeddings'],
];
const STOP = new Set(['for', 'the', 'a', 'an', 'to', 'of', 'and', 'in', 'with', 'my', 'best', 'tool', 'tools']);
const GROUP_OF = new Map(SYNONYMS.flatMap((g) => g.map((t) => [t, g])));

// "skills" -> "skill", "libraries" -> "library", "scraping" -> "scrap"; short words are left alone
export function stem(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}
export const queryWords = (q) => (q ?? '').toLowerCase().split(/\s+/).filter((w) => w && !STOP.has(w));
const variants = (w) => [...new Set([w, stem(w), ...(GROUP_OF.get(w) ?? []), ...(GROUP_OF.get(stem(w)) ?? [])])];

const FREE_COSTS = new Set(['free', 'open-source', 'freemium']);
const haystack = (i) => [i.name, i.what, i.desc, i.note, i.group, i.kind, i.license, ...(i.tags ?? []), ...(i.also ?? []),
  ...(i.platforms ?? []).map((p) => (p === 'self-host' ? 'self hosted selfhosted' : p)), FREE_COSTS.has(i.cost) ? 'free' : '', i.cost === 'open-source' ? 'open source' : ''].join(' ').toLowerCase();
const cache = new WeakMap();
const hay = (i) => cache.get(i) ?? (cache.set(i, haystack(i)), cache.get(i));
// words of up to 3 letters ("ci", "sql", "js") only count at the start of a word, so "ci" does not match "decision"
const has = (text, v) => (v.length <= 3 ? new RegExp('(^|[^a-z0-9])' + v.replace(/[^a-z0-9]/g, '\\$&')).test(text) : text.includes(v));

// 5 exact name, 4 name starts with, 3 name contains, 2 a tag, 1 anywhere else, 0 absent.
// A word of up to 3 letters needs a whole-word hit to score in the name ("ci" is in "CircleCI" but not a word there).
// A synonym counts 10% less than the word itself and never scores above tag level, so a long paper title cannot beat the tool.
const whole = (text, v) => new RegExp('(^|[^a-z0-9])' + v.replace(/[^a-z0-9]/g, '\\$&') + '([^a-z0-9]|$)').test(text);
function wordScore(i, w) {
  const name = String(i.name ?? '').toLowerCase(), tags = (i.tags ?? []).join(' ').toLowerCase(), h = hay(i);
  // the id with punctuation dropped ("next-js" -> "nextjs") so a spelling like "nextjs", "vscode" or "nodered" finds the entry
  const sq = String(i.id ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const tier = (v) => {
    if (v.length <= 3) return name === v ? 5 : whole(name, v) ? 4 : whole(tags, v) ? 2 : has(h, v) ? 1 : 0;
    return name === v || sq === v ? 5 : name.startsWith(v) || sq.startsWith(v) ? 4 : name.includes(v) ? 3 : tags.includes(v) ? 2 : h.includes(v) ? 1 : 0;
  };
  return Math.max(...variants(w).map((v) => (v === w ? tier(v) : Math.min(tier(v), 2) * 0.9)));
}
const hits = (i, words) => words.filter((w) => wordScore(i, w) > 0).length;

// f = { q, c (collection id), cost, v (verified only), loose, must }. Every search word (or a synonym of it) must appear.
// With loose, half of the words (rounded up) is enough: the page uses this when nothing matches exactly, and for "best matches".
export function matches(i, f) {
  if (f.c && i.cat !== f.c) return false;
  if (f.cost && i.cost !== f.cost) return false;
  if (f.v && !i.verified) return false;
  const words = queryWords(f.q);
  if (!words.length) return true;
  if (f.loose && f.must && !startsWord(i, f.must)) return false; // partial matches must contain the deciding word, see decidingWord
  const n = hits(i, words);
  return f.loose ? n >= Math.ceil(words.length / 2) : n === words.length;
}

// The query word that decides relevance, or undefined. It is the word found in the fewest entries, and only when it is at least
// twice as rare as the next one: in "rust web framework" that is "rust" (16 entries against 142 and 133), in "kubernetes cost monitoring"
// no word stands out. A partial match has to contain it (pass it as f.must together with loose). It counts only where a word starts,
// so "rust" does not match inside "virustotal" or "braintrust".
const startsWord = (i, w) => variants(w).some((v) => new RegExp('(^|[^a-z0-9])' + v.replace(/[^a-z0-9]/g, '\\$&')).test(hay(i)));
export function decidingWord(items, q) {
  const counts = queryWords(q).map((w) => ({ w, n: items.reduce((t, i) => t + (startsWord(i, w) ? 1 : 0), 0) })).filter((x) => x.n > 0).sort((x, y) => x.n - y.n);
  return counts.length === 1 || (counts.length > 1 && counts[0].n * 2 <= counts[1].n) ? counts[0].w : undefined;
}

// Higher = better. Sum of the word scores, +2 when every word is present; stars break ties inside a tier (max +0.9). 0 with no query.
export function rank(i, q) {
  const words = queryWords(q);
  if (!words.length) return 0;
  const sum = words.reduce((t, w) => t + wordScore(i, w), 0);
  // a tool lookup should not be filled with papers; they come first only when the query asks for them
  const paperPenalty = i.kind === 'paper' && !words.some((w) => /^(papers?|arxiv|research|study|survey)$/.test(w)) ? 1.5 : 0;
  return sum + (hits(i, words) === words.length ? 2 : 0) + Math.min(0.9, Math.log10((i.stars ?? 0) + 1) / 6) - paperPenalty;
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
