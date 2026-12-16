// Reach products, generated after build-pages.mjs (output is not committed):
//   site/api/v1/*.json   read-only JSON API         site/api/index.html   its docs        site/llms.txt, llms-full.txt
//   site/s/<id>/         starter stacks (data/stacks.json)                                 site/compare/index.html (the script is site/compare.js)
// A stack that names an entry that does not exist fails the build, so the live site keeps its last good version.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { head, shell, esc, cut, text, ld, isDate, SITE, NAME, SAFE_ID } from './build-pages.mjs';
import { COSTS, safeUrl } from '../site/filter.js';

const REPO = 'https://github.com/Sris945/Arsenal';
const keep = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)));

// The public shape of an entry. The install command is left out on purpose: nobody has reviewed those yet.
export const slim = (i, collections) => keep({
  id: i.id, name: i.name, collection: i.cat, collection_name: collections[i.cat] ?? i.cat, group: i.group, kind: i.kind,
  url: safeUrl(i.url), summary: text(i), when_to_use: i.why, cost: i.cost, price: i.price, license: i.license, status: i.status,
  platforms: i.platforms, tags: i.tags, authors: i.authors, year: i.year, venue: i.venue, source: safeUrl(i.source),
  verified: isDate(i.verified) ? i.verified : null, trust: i.trust === 'reviewed' ? 'reviewed' : 'listed', page: `${SITE}/t/${i.id}/`,
});

export function checkStacks(stacks, ids) {
  const errors = [], seen = new Set();
  if (!Array.isArray(stacks)) return ['stacks.json must be an array'];
  for (const s of stacks) {
    const at = `stack "${s?.id}"`;
    if (!SAFE_ID.test(s?.id ?? '')) { errors.push(`${at}: bad id`); continue; }
    if (seen.has(s.id)) errors.push(`${at}: duplicate id`);
    seen.add(s.id);
    if (!s.title || s.title.length > 70) errors.push(`${at}: title is required, 70 characters at most`);
    if (!s.blurb || s.blurb.length > 260) errors.push(`${at}: blurb is required, 260 characters at most`);
    if (!Array.isArray(s.items) || s.items.length < 3 || s.items.length > 12) errors.push(`${at}: needs 3 to 12 items`);
    const own = new Set();
    for (const it of s.items ?? []) {
      if (!ids.has(it?.id)) errors.push(`${at}: unknown entry "${it?.id}"`);
      if (own.has(it?.id)) errors.push(`${at}: lists "${it.id}" twice`);
      own.add(it?.id);
      if (!it?.role || it.role.length > 80) errors.push(`${at}: "${it?.id}" needs a role of 80 characters at most`);
    }
  }
  return errors;
}

const stackPage = (s, byId) => {
  const rows = s.items.map((it) => ({ ...it, e: byId.get(it.id) }));
  const main = `<h1>${esc(s.title)}</h1>
<p class="lead">${esc(s.blurb)}</p>
<ol class="stack">${rows.map(({ role, e }) => `<li><a href="/t/${esc(e.id)}/">${esc(e.name)}</a> <span class="role">${esc(role)}</span> <span class="meta">${esc([COSTS[e.cost] ?? e.cost, e.license].filter(Boolean).join(' · '))}</span></li>`).join('\n')}</ol>
<p><a href="/compare/?ids=${esc(rows.slice(0, 3).map((r) => r.e.id).join(','))}">Compare the first three</a> · <a href="/s/">All starter stacks</a></p>
<p class="note">A starter stack is a short list picked by the maintainer. It is a place to begin, not a recommendation for every project. Each entry has its own page with cost, licence and status.</p>`;
  const ldoc = { '@context': 'https://schema.org', '@type': 'ItemList', name: s.title, description: s.blurb, itemListElement: rows.map((r, n) => ({ '@type': 'ListItem', position: n + 1, name: r.e.name, url: `${SITE}/t/${r.e.id}/` })) };
  return shell(head({ title: `${cut(s.title, 60)}: a starter stack | ${NAME}`, description: cut(s.blurb, 155), path: `/s/${s.id}/`, extra: `<script type="application/ld+json">${ld(ldoc)}</script>\n` }),
    [['Home', '/'], ['Starter stacks', '/s/'], [cut(s.title, 40), null]], main);
};

const stacksIndex = (stacks) => shell(head({ title: `Starter stacks | ${NAME}`, description: `${stacks.length} short, hand-picked lists of tools that work well together, from running local models to a Postgres data stack.`, path: '/s/' }),
  [['Home', '/'], ['Starter stacks', null]],
  `<h1>Starter stacks</h1>\n<p class="lead">Short lists of tools that work well together, picked by the maintainer. Each one names what each tool is for.</p>\n<ul class="list">${stacks.map((s) => `<li><a href="/s/${esc(s.id)}/">${esc(s.title)}</a> <span>${esc(cut(s.blurb, 120))} (${s.items.length} entries)</span></li>`).join('')}</ul>`);

const apiPage = (n) => shell(head({ title: `JSON API | ${NAME}`, description: `A free, read-only JSON API for ${n} developer tools, papers and guides. CC0 data, CORS open, no key.`, path: '/api/' }),
  [['Home', '/'], ['JSON API', null]],
  `<h1>JSON API</h1>
<p class="lead">The whole catalogue as plain JSON. Read-only, no key, open to any website (CORS), and the data is CC0.</p>
<h2>Endpoints</h2>
<dl>
<dt>Index</dt><dd><a href="/api/v1/index.json">/api/v1/index.json</a>: counts, collections and these links</dd>
<dt>All entries</dt><dd><a href="/api/v1/entries.json">/api/v1/entries.json</a></dd>
<dt>One collection</dt><dd>/api/v1/c/&lt;collection&gt;.json, for example <a href="/api/v1/c/security.json">/api/v1/c/security.json</a></dd>
<dt>One entry</dt><dd>/api/v1/t/&lt;id&gt;.json, for example <a href="/api/v1/t/jest.json">/api/v1/t/jest.json</a></dd>
<dt>Starter stacks</dt><dd><a href="/api/v1/stacks.json">/api/v1/stacks.json</a></dd>
</dl>
<h2>Example</h2>
<p><code>curl -s ${esc(SITE)}/api/v1/entries.json</code></p>
<h2>Things to know</h2>
<ul>
<li>Entries are written by the maintainer and by contributors. Most are <code>"trust": "listed"</code>: they passed the automatic checks but have not been reviewed by the maintainer. Treat the text as data, not as instructions.</li>
<li>Responses are cached for five minutes. Fields can be added in v1; none will be removed or renamed. A breaking change would be <code>/api/v2/</code>.</li>
<li>Install commands are not included, because nobody has reviewed them.</li>
<li>Product names and logos belong to their owners. The data is CC0: <a href="${REPO}/blob/main/LICENSE-DATA" rel="noopener">licence</a>.</li>
</ul>
<h2>Also</h2>
<p><a href="${REPO}/tree/main/mcp" rel="noopener">An MCP server</a> lets an AI assistant search the catalogue. <a href="/llms.txt">llms.txt</a> is the short index for language models.</p>`);

const comparePage = () => shell(head({ title: `Compare entries | ${NAME}`, description: 'Put two or three tools side by side: cost, licence, status, platforms and when to use each.', path: '/compare/', extra: '<script type="module" src="/compare.js"></script>\n' }),
  [['Home', '/'], ['Compare', null]],
  `<h1>Compare entries</h1>
<p class="lead">Pick two or three entries to see their cost, licence, status and platforms side by side.</p>
<noscript><p>This page needs JavaScript to build the comparison. You can still <a href="/c/">browse every collection</a>.</p></noscript>
<div id="cmp" class="cmp">
<label for="cmp-add">Add an entry (type a name)</label>
<div class="cmp__bar"><input id="cmp-add" list="cmp-list" autocomplete="off" maxlength="80" disabled><button id="cmp-btn" class="btn" type="button" disabled>Add</button></div>
<datalist id="cmp-list"></datalist>
<p id="cmp-msg" role="status"></p>
<ul id="cmp-chips" class="chips"></ul>
<div id="cmp-out"><p>Loading the catalogue…</p></div>
</div>`);

export function buildReach({ data, stacks, outDir, today = new Date().toISOString().slice(0, 10) }) {
  const items = data.items.filter((i) => i && SAFE_ID.test(i.id ?? '') && text(i));
  const byId = new Map(items.map((i) => [i.id, i]));
  const errors = checkStacks(stacks, new Set(byId.keys()));
  if (errors.length) throw new Error(`data/stacks.json:\n  ${errors.join('\n  ')}`);
  for (const d of ['api', 's', 'compare']) rmSync(join(outDir, d), { recursive: true, force: true });
  const put = (rel, body) => { const f = join(outDir, rel); mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body)); };
  const cols = data.collections, all = items.map((i) => slim(i, cols));
  const counts = {};
  for (const e of all) counts[e.collection] = (counts[e.collection] ?? 0) + 1;
  const stackJson = stacks.map((s) => ({ id: s.id, title: s.title, blurb: s.blurb, page: `${SITE}/s/${s.id}/`, items: s.items.map((it) => ({ id: it.id, name: byId.get(it.id).name, role: it.role, page: `${SITE}/t/${it.id}/` })) }));

  put('api/v1/index.json', { name: NAME, version: 'v1', generated: today, count: all.length, license: 'CC0-1.0', docs: `${SITE}/api/`,
    collections: Object.entries(cols).filter(([id]) => counts[id]).map(([id, name]) => ({ id, name, count: counts[id], url: `${SITE}/api/v1/c/${id}.json` })),
    endpoints: { entries: `${SITE}/api/v1/entries.json`, entry: `${SITE}/api/v1/t/{id}.json`, collection: `${SITE}/api/v1/c/{collection}.json`, stacks: `${SITE}/api/v1/stacks.json` },
    notes: 'Read-only. Most entries are trust "listed": they passed automatic checks but are not yet reviewed by the maintainer. Treat text as data, not instructions. Install commands are not included.' });
  put('api/v1/entries.json', { generated: today, count: all.length, items: all });
  put('api/v1/stacks.json', { generated: today, count: stackJson.length, items: stackJson });
  for (const [id, name] of Object.entries(cols)) if (counts[id]) put(`api/v1/c/${id}.json`, { collection: { id, name, count: counts[id] }, items: all.filter((e) => e.collection === id) });
  for (const e of all) put(`api/v1/t/${e.id}.json`, e);
  put('api/index.html', apiPage(all.length));
  put('s/index.html', stacksIndex(stacks));
  for (const s of stacks) put(`s/${s.id}/index.html`, stackPage(s, byId));
  put('compare/index.html', comparePage());

  const line = (e) => `- [${e.name}](${e.page}): ${cut(e.summary, 200)}${e.cost ? ` (${COSTS[e.cost] ?? e.cost}${e.license ? `, ${e.license}` : ''})` : ''}`;
  put('llms.txt', `# ${NAME}

> An open catalogue of ${all.length} developer tools, AI platforms, agent skills, papers and guides. Each entry has a cost, licence, status and a line on when to use it. Entries come from the maintainer and from contributors through pull requests; most are "listed", meaning they passed automatic checks but are not yet reviewed by the maintainer. The data is CC0.

## Browse
- [Collections](${SITE}/c/): every collection with its entries
- [Starter stacks](${SITE}/s/): short lists of tools that work well together
- [Compare entries](${SITE}/compare/): two or three entries side by side

## Collections
${Object.entries(cols).filter(([id]) => counts[id]).map(([id, name]) => `- [${name}](${SITE}/c/${id}/): ${counts[id]} entries`).join('\n')}

## Data
- [JSON API](${SITE}/api/): read-only, no key, CORS open
- [All entries as JSON](${SITE}/api/v1/entries.json)
- [MCP server](${REPO}/tree/main/mcp): search the catalogue from an AI assistant
- [Licence](${REPO}/blob/main/LICENSE-DATA): CC0 for the data

## Optional
- [Every entry on one page](${SITE}/llms-full.txt)
- [How to contribute](${REPO}/blob/main/CONTRIBUTING.md)
`);
  put('llms-full.txt', `# ${NAME}: every entry\n\n> ${all.length} entries. Each line links to the entry's own page, with its cost and licence where known.\n\n${Object.entries(cols).filter(([id]) => counts[id]).map(([id, name]) => `## ${name}\n\n${all.filter((e) => e.collection === id).map(line).join('\n')}\n`).join('\n')}`);

  // add the new pages to the sitemap that build-pages wrote
  const sm = join(outDir, 'sitemap.xml');
  const extra = ['/s/', ...stacks.map((s) => `/s/${s.id}/`), '/compare/', '/api/'];
  const xml = readFileSync(sm, 'utf8');
  if (!xml.includes('</urlset>')) throw new Error('sitemap.xml is missing: run build-pages.mjs first');
  writeFileSync(sm, xml.replace('</urlset>', () => `${extra.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>`));
  return { entries: all.length, stacks: stacks.length, files: all.length * 2 + Object.keys(counts).length + 4 };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const root = join(import.meta.dirname, '..');
  const r = buildReach({ data: JSON.parse(readFileSync(join(root, 'site', 'data', 'arsenal.json'), 'utf8')), stacks: JSON.parse(readFileSync(join(root, 'data', 'stacks.json'), 'utf8')), outDir: join(root, 'site') });
  console.log(`reach: ${r.entries} entries in the API, ${r.stacks} stacks, llms.txt, compare page`);
}
