// Writes plain HTML pages from site/data/arsenal.json, so search engines and shared links see real content:
//   site/t/<id>/index.html   one page per entry          site/c/<collection>/index.html   one page per collection
//   site/c/index.html        all collections             site/sitemap.xml, site/feed.xml
// Run after build-data.mjs (Vercel does both). Output folders are generated, not committed.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { COSTS, STATUSES, PLATFORMS, safeUrl } from '../site/filter.js';

export const SITE = (process.env.SITE_URL || 'https://ssarsenal.vercel.app').replace(/\/$/, '');
export const NAME = "Sri's Arsenal";
export const SAFE_ID = /^[a-z0-9][a-z0-9-]*$/;
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
export const ld = (o) => JSON.stringify(o).replace(/</g, '\\u003c'); // "</script>" inside a value cannot end the block
export const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '');
export const text = (i) => i.what ?? i.desc ?? '';
const APP_KINDS = new Set(['tool', 'library', 'framework', 'service', 'plugin', 'mcp', 'agent', 'skill']);

export function head({ title, description, path, type = 'website', extra = '', noindex = false }) {
  const url = `${SITE}${path}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">${noindex ? '\n<meta name="robots" content="noindex">' : ''}
<meta property="og:site_name" content="${NAME}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE}/share-1000.jpeg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/atom+xml" title="${NAME}: new entries" href="/feed.xml">
<script src="/theme.js"></script>
<link rel="stylesheet" href="/pages.css">
${extra}</head>`;
}

export const shell = (headHtml, crumbs, main) => `${headHtml}
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="top__in"><a class="brand" href="/"><img class="brand__mark" src="/favicon.svg" alt="" width="34" height="34"><span class="brand__t"><span class="brand__n">${NAME}</span><span class="brand__s">Knowledge base</span></span></a>
<nav class="top__nav" aria-label="Site"><a href="/c/">Collections</a><a href="/s/">Starter stacks</a><a href="/compare/">Compare</a></nav>
<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map(([label, href]) => `<li>${href ? `<a href="${esc(href)}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}</li>`).join('')}</ol></nav></div></header>
<main id="main">
${main}
</main>
<footer class="foot"><p>Product names and logos are trademarks of their owners and are shown only to identify the tools. ${NAME} is not affiliated with or endorsed by any listed tool or company.</p>
<p><a href="/s/">Starter stacks</a> · <a href="/compare/">Compare entries</a> · <a href="/api/">JSON API</a> · <a href="/llms.txt">llms.txt</a></p>
<p>Own a listed tool and want the entry changed or removed? <a href="https://github.com/Sris945/Arsenal/issues/new?template=listing-change.yml" rel="noopener">Open an issue</a>. Data is CC0 on <a href="https://github.com/Sris945/Arsenal" rel="noopener">GitHub</a>.</p></footer>
</body>
</html>
`;

function jsonLd(i, url) {
  const base = { '@context': 'https://schema.org', name: i.name, description: text(i), url, sameAs: safeUrl(i.url) ?? undefined };
  if (i.kind === 'paper') return { ...base, '@type': 'ScholarlyArticle', author: (i.authors ?? []).map((name) => ({ '@type': 'Person', name })), datePublished: i.year ? String(i.year) : undefined };
  if (i.kind === 'course') return { ...base, '@type': 'Course' };
  if (APP_KINDS.has(i.kind)) {
    return { ...base, '@type': 'SoftwareApplication', applicationCategory: 'DeveloperApplication',
      ...(i.cost === 'free' || i.cost === 'open-source' ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } } : {}) };
  }
  return { ...base, '@type': 'CreativeWork' };
}

function similar(i, items) {
  const tags = new Set(i.tags ?? []);
  return items.filter((x) => x.id !== i.id && x.cat === i.cat && SAFE_ID.test(x.id))
    .map((x) => ({ x, s: (x.group === i.group ? 2 : 0) + (x.tags ?? []).filter((t) => tags.has(t)).length + Math.min(0.9, Math.log10((x.stars ?? 0) + 1) / 6) }))
    .filter((r) => r.s >= 2).sort((a, b) => b.s - a.s).slice(0, 6).map((r) => r.x);
}

function entryPage(i, ctx) {
  const path = `/t/${i.id}/`, url = SITE + path, collName = ctx.collections[i.cat] ?? i.cat;
  const facts = [
    ['Cost', i.cost && COSTS[i.cost]], ['Price', i.price], ['Licence', i.license], ['Status', i.status && STATUSES[i.status]],
    ['Platforms', i.platforms?.map((p) => PLATFORMS[p] ?? p).join(', ')], ['Type', i.kind], ['Group', i.group],
    ['Authors', i.authors?.join(', ')], ['Year', i.year], ['Venue', i.venue], ['Stars', i.stars && i.stars.toLocaleString('en-US')],
    ['Listed', isDate(i.verified) ? i.verified : ''], ['Review', i.trust === 'reviewed' ? 'Reviewed by the maintainer' : 'Listed: passed the checks, not yet reviewed by the maintainer'],
  ].filter(([, v]) => v);
  const links = [...new Set([i.url, i.source, ...(i.links ?? [])].map(safeUrl).filter(Boolean))];
  const sim = similar(i, ctx.items);
  const main = `<article>
<p class="eyebrow"><a href="/c/${esc(i.cat)}/">${esc(collName)}</a> · ${esc(i.group ?? '')}</p>
<h1>${i.icon ? `<img class="logo" src="/icons/${esc(i.icon)}.svg" alt="" width="40" height="40"> ` : ''}${esc(i.name)}</h1>
<p class="lead">${esc(text(i))}</p>
${i.why ? `<h2>When to reach for it</h2>\n<p>${esc(i.why)}</p>` : ''}
${links.length ? `<p class="cta">${links.map((u, n) => `<a class="btn${n ? ' btn--2' : ''}" href="${esc(u)}" rel="noopener noreferrer">${n ? esc(new URL(u).hostname.replace(/^www\./, '')) : `Open ${esc(i.name)}`}</a>`).join(' ')}</p>` : ''}
<h2>Facts</h2>
<dl>${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${i.tags?.length ? `<p class="tags">${i.tags.map((t) => `<a href="/#q=${encodeURIComponent(t)}">${esc(t)}</a>`).join(' ')}</p>` : ''}
${sim.length ? `<h2>Similar</h2>\n<ul class="list">${sim.map((x) => `<li><a href="/t/${esc(x.id)}/">${esc(x.name)}</a> <span>${esc(cut(text(x), 90))}</span></li>`).join('')}</ul>` : ''}
<p><a href="/#q=${encodeURIComponent(i.name)}">See it in the full catalogue</a> · <a href="/compare/?ids=${esc(i.id)}">Compare it with other entries</a></p>
</article>`;
  const h = head({ title: `${cut(i.name, 45)}: what it is and when to use it | ${NAME}`, description: cut(text(i), 155), path,
    noindex: i.status === 'shut-down', extra: `<script type="application/ld+json">${ld(jsonLd(i, url))}</script>\n` });
  return shell(h, [['Home', '/'], [collName, `/c/${i.cat}/`], [i.name, null]], main);
}

function collectionPage(cat, name, list) {
  const groups = new Map();
  for (const i of list) { const g = i.group ?? 'Other'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(i); }
  const main = `<h1>${esc(name)}</h1>
<p class="lead">${list.length} entries in ${esc(name)}, each with its cost, licence, status and when to use it. <a href="/#c=${esc(cat)}">Filter and search this collection in the app</a>.</p>
${[...groups].map(([g, xs]) => `<h2>${esc(g)} <span class="n">${xs.length}</span></h2>\n<ul class="list">${xs.map((x) => `<li><a href="/t/${esc(x.id)}/">${esc(x.name)}</a> <span>${esc(cut(text(x), 110))}</span></li>`).join('')}</ul>`).join('\n')}`;
  const h = head({ title: `${name}: ${list.length} tools, papers and guides | ${NAME}`, description: `${list.length} entries in ${name}: ${cut(list.slice(0, 6).map((x) => x.name).join(', '), 100)} and more, each with cost, licence and status.`, path: `/c/${cat}/` });
  return shell(h, [['Home', '/'], ['Collections', '/c/'], [name, null]], main);
}

function indexPage(collections, counts) {
  const main = `<h1>Collections</h1>
<p class="lead">${Object.values(counts).reduce((a, b) => a + b, 0)} entries in ${Object.keys(counts).length} collections.</p>
<ul class="list">${Object.entries(collections).filter(([id]) => counts[id]).map(([id, n]) => `<li><a href="/c/${esc(id)}/">${esc(n)}</a> <span>${counts[id]} entries</span></li>`).join('')}</ul>`;
  return shell(head({ title: `All collections | ${NAME}`, description: `Browse every collection in ${NAME}: developer tools, AI platforms, agent skills, papers and references.`, path: '/c/' }), [['Home', '/'], ['Collections', null]], main);
}

export function buildPages({ data, outDir, today = new Date().toISOString().slice(0, 10) }) {
  const items = data.items.filter((i) => i && SAFE_ID.test(i.id ?? '') && text(i));
  const skipped = data.items.length - items.length;
  const ctx = { items, collections: data.collections };
  for (const d of ['t', 'c']) rmSync(join(outDir, d), { recursive: true, force: true });
  const put = (rel, body) => { const f = join(outDir, rel); mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, body); };
  const urls = [['/', today], ['/c/', today]];
  const counts = {};
  for (const [cat, name] of Object.entries(data.collections)) {
    const list = items.filter((i) => i.cat === cat);
    if (!list.length) continue;
    counts[cat] = list.length;
    put(`c/${cat}/index.html`, collectionPage(cat, name, list));
    urls.push([`/c/${cat}/`, today]);
  }
  put('c/index.html', indexPage(data.collections, counts));
  for (const i of items) {
    put(`t/${i.id}/index.html`, entryPage(i, ctx));
    if (i.status !== 'shut-down') urls.push([`/t/${i.id}/`, isDate(i.verified) ? i.verified : today]);
  }
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p, d]) => `  <url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  const newest = items.filter((i) => isDate(i.verified)).sort((a, b) => b.verified.localeCompare(a.verified)).slice(0, 50);
  put('feed.xml', `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">\n<title>${NAME}: new entries</title>\n<id>${SITE}/</id>\n<link href="${SITE}/feed.xml" rel="self"/>\n<link href="${SITE}/"/>\n<updated>${newest[0]?.verified ?? today}T00:00:00Z</updated>\n<author><name>${NAME}</name></author>\n${newest.map((i) => `<entry><title>${esc(i.name)}</title><id>${SITE}/t/${i.id}/</id><link href="${SITE}/t/${i.id}/"/><updated>${i.verified}T00:00:00Z</updated><summary>${esc(cut(text(i), 200))}</summary></entry>`).join('\n')}\n</feed>\n`);
  return { entries: items.length, collections: Object.keys(counts).length, urls: urls.length, skipped };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const root = join(import.meta.dirname, '..', 'site');
  const r = buildPages({ data: JSON.parse(readFileSync(join(root, 'data', 'arsenal.json'), 'utf8')), outDir: root });
  console.log(`pages: ${r.entries} entries, ${r.collections} collections, ${r.urls} sitemap URLs${r.skipped ? `, ${r.skipped} skipped (no safe id or no description)` : ''}`);
}
