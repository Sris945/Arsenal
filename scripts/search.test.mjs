// Search regression test: realistic queries against the built catalogue (run `node scripts/build-data.mjs` first).
// "pool" is what the page ranks for "Best matches": every item that matches at least half of the query words.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { matches, rank, queryWords, stem, decidingWord } from '../site/filter.js';

const items = JSON.parse(readFileSync(new URL('../site/data/arsenal.json', import.meta.url), 'utf8')).items;
const best = (q, n = 6) => items.filter((i) => matches(i, { q, loose: true })).sort((a, b) => rank(b, q) - rank(a, q)).slice(0, n).map((i) => i.id);

assert.deepEqual(queryWords('the best vector DB for rag'), ['vector', 'db', 'rag'], 'stop words are dropped');
assert.equal(stem('skills'), 'skill'); assert.equal(stem('libraries'), 'library'); assert.equal(stem('class'), 'class'); assert.equal(stem('ci'), 'ci');

// [query, id that must be in the first N, N]
const MUST = [
  ['postgres', 'postgresql', 3], ['docker alternative', 'podman', 3], ['password manager', 'bitwarden', 3], ['read later', 'wallabag', 3],
  ['rss reader', 'miniflux', 3], ['color palette', 'coolors', 3], ['git tui', 'lazygit', 3], ['fast grep', 'ripgrep', 3], ['type checker', 'mypy', 3],
  ['vector database', 'pgvector', 6], ['vector db', 'qdrant', 6], ['terraform', 'terraform', 3], ['kubernetes', 'kubernetes', 3],
  ['llm evaluation', 'promptfoo', 12], ['mcp server', 'awesome-mcp-servers', 6], ['pentest', 'metasploit', 6], ['backup', 'restic', 6],
  ['text to speech', 'kokoro-tts', 6], ['diagram', 'mermaid', 6], ['react components', 'shadcn-ui', 6], ['js bundler', 'esbuild', 6],
  ['django', 'django', 3], ['jest', 'jest', 3], ['ffmpeg', 'ffmpeg', 3],
  // spellings that only match the id, not the display name ("Next.js", "Go", "Node-RED", "Fly.io", "LM Studio"); the editor itself comes first
  ['nextjs', 'nextjs', 3], ['golang', 'go-lang', 3], ['nodered', 'node-red', 3], ['flyio', 'fly-io', 3], ['lmstudio', 'lm-studio', 3], ['vscode', 'vscode', 1],
];
for (const [q, id, n] of MUST) assert.ok(best(q, n).includes(id), `"${q}" should list ${id} in its first ${n}, got: ${best(q, n).join(', ')}`);

// no realistic query comes back empty, and gibberish does
for (const q of ['free llm api', 'js bundler', 'learn python', 'claude code skills', 'self hosted', 'note taking', 'ci']) assert.ok(best(q).length > 0, `"${q}" returned nothing`);
assert.equal(items.filter((i) => matches(i, { q: 'zzzz qqqq', loose: true })).length, 0);

// short words need a whole word: "ci" must not list Cilium or Civitai ahead of real CI tools
assert.ok(!best('ci', 3).some((id) => ['cilium', 'civitai'].includes(id)), '"ci" matched inside longer words');
// a synonym never lifts a long paper title above the tool
assert.ok(!best('llm evaluation', 2).some((id) => items.find((i) => i.id === id).kind === 'paper'), 'papers should not lead a tool search');
// partial matches: the one word that decides relevance must be present, and only where a word starts
const partial = (q) => { const must = decidingWord(items, q); return items.filter((i) => matches(i, { q, loose: true, must })).sort((a, b) => rank(b, q) - rank(a, q)).slice(0, 8).map((i) => i.id); };
assert.equal(decidingWord(items, 'rust web framework'), 'rust');
assert.equal(decidingWord(items, 'kubernetes cost monitoring'), undefined, 'no word stands out, so nothing is forced');
assert.equal(decidingWord(items, 'python agent framework'), undefined);
assert.equal(decidingWord(items, 'zzzz qqqq'), undefined, 'words that match nothing decide nothing');
assert.equal(decidingWord(items, 'postgres'), 'postgres', 'a single word decides');
const rustish = partial('rust web framework');
assert.ok(rustish.includes('tauri') && rustish.includes('rust-book'), rustish.join());
assert.ok(!rustish.some((id) => ['virustotal', 'braintrust', 'django', 'flask'].includes(id)), '"rust" must not match inside other words or be dropped: ' + rustish.join());
assert.ok(partial('typed python agents').includes('pydantic-ai'));
assert.ok(partial('postgres backup tool').slice(0, 4).every((id) => /backup|restic|borg|duplicati|litestream/.test(id)), partial('postgres backup tool').join());
assert.deepEqual(partial('kubernetes cost monitoring'), best('kubernetes cost monitoring', 8), 'without a deciding word the old behaviour is unchanged');
console.log(`search.test.mjs: all assertions passed (${MUST.length} ranked queries)`);
