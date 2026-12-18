import { COSTS, STATUSES, PLATFORMS, KINDS, safeUrl, matches, decidingWord, parseHash, buildHash, cleanItem, rank, buildRecord, newFileUrl, queryWords } from './filter.js';

const $ = (s) => document.querySelector(s);
// DOM builder: children are appended as text nodes, never parsed as HTML, so catalogue and visitor text cannot inject markup.
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c);
  return e;
};

const STORE = 'arsenal.user.v1';
const store = {
  read() { try { const v = JSON.parse(localStorage.getItem(STORE) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } },
  write(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); return true; } catch { return false; } },
};
const TONE = { active: 'ok', stale: 'warn', renamed: 'warn', archived: 'bad', 'shut-down': 'bad' };
const fmtDate = (d) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
const fmtStars = (n) => { const k = n / 1000; return n < 1000 ? String(n) : k >= 9.95 ? `${Math.round(k)}k` : `${k.toFixed(1)}k`; };
// clear first, so a repeated message is announced again
const say = (msg) => { const el = $('#footStatus'); el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 50); };
const linkLabel = (u) => { const x = new URL(u); return (x.host.replace(/^www\./, '') + (x.pathname === '/' ? '' : x.pathname)).replace(/\/$/, ''); };

let data, userItems = [], filters = parseHash(location.hash), built = false;
const allItems = () => [...data.items, ...userItems];
const chipEls = {};

/* theme: wired first so the toggle works even if the data fails to load */
const paintTheme = () => {
  const toLight = document.documentElement.dataset.theme === 'dark';
  $('#theme').textContent = toLight ? '☀' : '☾';
  $('#theme').setAttribute('aria-label', toLight ? 'Switch to light mode' : 'Switch to dark mode');
};
$('#theme').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('arsenal.theme', t); } catch { /* storage blocked: the choice lasts for this visit only */ }
  paintTheme();
  fxMod?.get(document.querySelector('[data-fx]'))?.setPalette(fxPalette());
});
paintTheme();

const BLURB = { build: 'Editors, frameworks and app builders', ui: 'Components, generators and design references', ai: 'Assistants, models and local runners',
  agents: 'Skills, MCP servers and agent tooling', research: 'Papers and patents worth rereading', security: 'Security tools and references',
  learning: 'Courses, cheat sheets and guides', life: 'Notes for living well', saves: 'Links saved for later',
  data: 'Databases, warehouses and data pipelines', devops: 'Containers, infrastructure and observability', automation: 'Workflow builders, scrapers and no-code tools' };

/* cards */
// a real brand icon where the kit has one, else the first letter on the same tile
const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 8;
const mark = (i) => h('span', { class: `ico${i.icon ? '' : ` ico--letter ico--h${hue(i.id ?? i.name)}`}`, 'aria-hidden': 'true' }, i.icon ? h('img', { src: `icons/${i.icon}.svg`, alt: '', width: '24', height: '24', loading: 'lazy' }) : (i.name.match(/[A-Za-z0-9]/)?.[0] ?? '·').toUpperCase());
function card(i) {
  const url = safeUrl(i.url);
  const badges = [];
  if (i.cost) {
    badges.push(h('span', { class: `pill pill--${i.cost}` }, COSTS[i.cost] ?? i.cost));
    const tone = TONE[i.status] ?? '';
    badges.push(h('span', { class: `badge ${tone ? `badge--${tone}` : ''}` }, h('span', { class: 'dot', 'aria-hidden': 'true' }), STATUSES[i.status] ?? i.status));
    if (i.stars) badges.push(h('span', { class: 'badge' }, h('span', { 'aria-hidden': 'true' }, '★ '), fmtStars(i.stars), h('span', { class: 'sr' }, ' stars')));
    if (i.from === 'user') badges.push(h('span', { class: 'badge' }, 'Mine'));
    else if (!i.verified) badges.push(h('span', { class: 'badge badge--dashed' }, 'Unverified'));
  }
  return h('article', { class: 'card' },
    h('div', { class: 'card__head' }, mark(i),
      h('h4', { class: 'card__title' }, url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, i.name, h('span', { class: 'sr' }, ' (opens in a new tab)')) : i.name)),
    h('p', { class: 'card__what' }, i.what),
    i.renamedTo ? h('p', { class: 'n' }, `Now called ${i.renamedTo}`) : null,
    badges.length ? h('div', { class: 'badges' }, badges) : null,
    i.tags?.length ? h('div', { class: 'tags' }, i.tags.slice(0, 2).map((t) => h('button', { class: 'tag', type: 'button', onclick: () => { $('#q').value = t; setFilters({ q: t }); $('#q').focus(); } }, h('span', { 'aria-hidden': 'true' }, '#'), t))) : null,
    h('div', { class: 'card__foot' },
      h('span', { class: 'n' }, i.verified ? `${stamp(i)[0]} ${fmtDate(i.verified)}` : i.from === 'user' && url ? new URL(url).hostname.replace(/^www\./, '') : ''),
      h('button', { class: 'btn btn--secondary', type: 'button', 'aria-label': `Details for ${i.name}`, onclick: () => openDetails(i) }, 'Details')));
}

/* results */
// what the date on a card means: only the maintainer's own review earns "Reviewed"; the rest were listed or source-checked by scripts
const stamp = (i) => [i.trust === 'reviewed' ? 'Reviewed' : i.trust === 'listed' ? 'Listed' : 'Checked'];

function render() {
  const f = filters, gen = ++renderGen;
  grids = [];
  let pool = allItems().filter((i) => matches(i, { ...f, c: '' }));
  // nothing matched every word: show items that match some of them, and say so
  const loose = Boolean(f.q) && !pool.length && queryWords(f.q).length > 1;
  const must = loose || queryWords(f.q).length > 1 ? decidingWord(allItems(), f.q) : undefined;
  if (loose) pool = allItems().filter((i) => matches(i, { ...f, c: '', loose: true, must }));
  const shown = f.c ? pool.filter((i) => i.cat === f.c) : pool;
  for (const [id, el] of Object.entries(chipEls)) {
    el.btn.setAttribute('aria-pressed', String((f.c || '') === id));
    el.n.textContent = String(id ? pool.filter((i) => i.cat === id).length : pool.length);
  }
  const active = Boolean(f.q || f.c || f.cost || f.v);
  $('#count').textContent = loose && shown.length ? `Nothing matched every word. ${shown.length} partial matches shown.` : active ? `${shown.length} of ${allItems().length} items shown` : `${allItems().length} items`;
  $('#clear').hidden = !active;
  const out = [], jump = [];
  for (const [cid, cname] of Object.entries(data.collections)) {
    const inCol = shown.filter((i) => i.cat === cid);
    if (!inCol.length) continue;
    const groups = new Map();
    for (const i of inCol) { const g = i.group ?? 'Other'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(i); }
    jump.push(h('optgroup', { label: cname }, [...groups].map(([g, list]) => h('option', { value: gid(cid, g) }, `${g} (${list.length})`))));
    out.push(h('section', { class: 'col' },
      h('div', { class: 'col__head' }, h('span', { class: 'col__i', 'aria-hidden': 'true' }, String(Object.keys(data.collections).indexOf(cid) + 1).padStart(2, '0')), h('h2', { id: `h-${cid}` }, cname), h('span', { class: 'n' }, String(inCol.length))),
      [...groups].map(([g, list]) => h('div', { class: 'group', id: gid(cid, g) }, h('h3', {}, g), lazyGrid(f.q ? [...list].sort((a, b) => rank(b, f.q) - rank(a, f.q)) : list)))));
  }
  // a flat strip of the best few, because grouped results can bury the right tool several groups down
  const near = queryWords(f.q).length ? allItems().filter((i) => matches(i, { ...f, loose: true, must })) : [];
  const best = near.length > shown.length || shown.length >= 8 ? near.sort((a, b) => rank(b, f.q) - rank(a, f.q)).slice(0, 6) : [];
  if (best.length) out.unshift(h('section', { class: 'col col--best' }, h('div', { class: 'col__head' }, h('h2', { id: 'h-best' }, 'Best matches'), h('span', { class: 'n' }, String(best.length))), h('div', { class: 'group' }, h('div', { class: 'grid' }, best.map(card)))));
  $('#jump').replaceChildren(h('option', { value: '' }, 'Group'), ...jump);
  $('#jump').parentElement.hidden = !jump.length;
  $('#results').replaceChildren(...(out.length ? out : [h('div', { class: 'empty' }, h('p', {}, 'Nothing matches those filters.'), h('button', { class: 'btn btn--secondary', type: 'button', onclick: clearAll }, 'Clear filters'))]));
  const pump = () => { // 600 cards built at once freeze a mid-range phone for ~2 s; build a few groups per turn instead
    const t = performance.now();
    while (gen === renderGen && grids.length && performance.now() - t < 12) grids.shift().fill();
    if (gen === renderGen && grids.length) setTimeout(pump);
  };
  pump();
}
// a group's cards are built when its turn comes, or at once when the jump menu aims at it
let renderGen = 0, grids = [];
function lazyGrid(list) {
  const g = h('div', { class: 'grid' });
  let todo = list;
  g.fill = () => { if (todo) { g.append(...todo.map(card)); todo = null; } };
  grids.push(g);
  return g;
}

const gid = (cid, g) => `g-${cid}-${g.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
$('#jump').addEventListener('change', (e) => {
  // instant, not smooth: a smooth scroll chases the estimated heights of skipped groups and ends in the wrong place
  const el = $(`#${CSS.escape(e.target.value)}`);
  el?.querySelector('.grid').fill();
  // groups between here and the target only get their real height once rendered, so re-aim as they settle
  for (const ms of [0, 60, 200]) setTimeout(() => el?.scrollIntoView({ block: 'start', behavior: 'instant' }), ms);
  e.target.value = '';
});
const totop = $('#totop');
addEventListener('scroll', () => { totop.hidden = scrollY < 1400; }, { passive: true });
totop.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

// Results sit below the hero, so a filter change brings them into view. Clearing the search box by typing stays put.
function toResults(behavior) {
  // what stays pinned differs by layout (whole header, top row only, or chip row only), so measure the sticky one
  const pinned = ['.stick', '.bar', '.chipbar'].map($).filter((e) => getComputedStyle(e).position === 'sticky').reduce((n, e) => Math.max(n, e.offsetHeight), 0);
  const top = $('.band').getBoundingClientRect().top;
  if (top > pinned + 8) window.scrollBy({ top: top - pinned, behavior: behavior ?? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth') });
}
function setFilters(patch) {
  if (!data) return; // the data fetch failed: the retry alert is showing
  filters = { ...filters, ...patch };
  history.replaceState(null, '', location.pathname + location.search + buildHash(filters));
  render();
  if (!('q' in patch && !patch.q)) toResults();
}
function syncInputs() {
  $('#q').value = filters.q; $('#cost').value = filters.cost; $('#verified').checked = filters.v;
}
function clearAll() { setFilters({ q: '', c: '', cost: '', v: false }); syncInputs(); $('#q').focus(); }

/* details drawer */
function openDetails(i) {
  const d = $('#drawer');
  const rows = [
    ['Cost', i.cost && COSTS[i.cost]], ['Price', i.price], ['Licence', i.license], ['Status', i.status && STATUSES[i.status]], ['Now called', i.renamedTo],
    ['Platforms', i.platforms?.map((p) => PLATFORMS[p] ?? p).join(', ')], ['Also covers', i.also?.join(', ')],
    ['Version', i.pin], ['Authors', i.authors?.join(', ')], ['Year', i.year], ['Venue', i.venue],
    ['Trust', i.trust && ({ reviewed: 'Reviewed by the maintainer', listed: 'Listed: passed the checks, not yet reviewed', flagged: 'Flagged: known risk, read before use' })[i.trust]],
    ['Last push', fmtDate(i.lastPush)], ['Stars', i.stars && fmtStars(i.stars)],
    [stamp(i)[0], i.cost ? (i.verified ? fmtDate(i.verified) : 'Not checked against a source') : ''],
  ].filter(([, v]) => v);
  const links = [...new Set((i.links ?? []).map(safeUrl).filter(Boolean))];
  let armed = false;
  d.replaceChildren(h('div', { class: 'dlg' },
    h('div', { class: 'dlg__head' }, mark(i), h('h2', { id: 'd-title', tabindex: '-1' }, i.name),
      h('button', { class: 'btn btn--secondary btn--icon', type: 'button', 'aria-label': 'Close details', onclick: () => d.close() }, '×')),
    h('p', {}, i.what),
    i.why ? h('section', {}, h('h3', {}, 'When to reach for it'), h('p', {}, i.why)) : null,
    i.desc && i.desc !== i.what && i.desc !== i.why ? h('section', {}, h('h3', {}, 'From my notes'), h('p', {}, i.desc)) : null,
    rows.length ? h('section', {}, h('h3', {}, 'Facts'), h('dl', { class: 'dl' }, rows.map(([k, v]) => [h('dt', {}, k), h('dd', {}, String(v))]))) : null,
    i.install ? h('section', {}, h('h3', {}, 'Install'), h('pre', { class: 'code' }, h('code', {}, i.install)),
      h('button', { class: 'btn btn--secondary', type: 'button', onclick: async (e) => {
        const b = e.currentTarget;
        try { await navigator.clipboard.writeText(i.install); b.textContent = 'Copied'; say('Install command copied.'); } catch { b.textContent = 'Copy failed: select the text instead'; say('Copy failed. Select the command and copy it instead.'); }
        setTimeout(() => { b.textContent = 'Copy command'; }, 2500);
      } }, 'Copy command')) : null,
    i.id && i.from !== 'user' ? h('section', {}, h('h3', {}, 'Permalink'), h('p', {}, h('a', { href: `t/${i.id}/` }, 'Open this entry on its own page'))) : null,
    links.length ? h('section', {}, h('h3', {}, 'Links'), h('ul', { class: 'links' }, links.map((u) => h('li', {}, h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, linkLabel(u), h('span', { class: 'sr' }, ' (opens in a new tab)')))))) : null,
    i.note ? h('section', {}, h('h3', {}, 'Source note'), h('p', {}, i.note)) : null,
    i.from === 'user' ? h('section', {}, h('button', { class: 'btn btn--secondary', type: 'button', onclick: (e) => {
      const b = e.currentTarget;
      if (!armed) { armed = true; b.textContent = 'Click again to delete'; say('Press the button again to delete this item.'); setTimeout(() => { armed = false; b.textContent = 'Delete this item'; }, 5000); return; }
      userItems = userItems.filter((x) => x.id !== i.id); store.write(userItems); d.close(); render(); $('#q').focus(); say(`Deleted “${i.name}”.`);
    } }, 'Delete this item')) : null));
  d.showModal(); $('#d-title').focus(); // start at the title, not on the close button
}

/* add, export, import */
const REPO = 'Sris945/Arsenal'; // submissions become pull requests here
const FIELDS = ['name', 'cat', 'group', 'kind', 'url', 'what', 'why', 'cost', 'status', 'tags', 'source'];
const formDefaults = () => { $('#f-cost').value = 'unknown'; $('#f-status').value = 'active'; }; // never claim a price or state the visitor did not give
const setGroups = () => $('#groupList').replaceChildren(...[...new Set(allItems().filter((i) => i.cat === $('#f-cat').value && i.group).map((i) => i.group))].sort().map((g) => h('option', { value: g })));
function submitAdd(e) {
  e.preventDefault();
  const status = $('#addStatus');
  if (!data) { status.textContent = 'The catalogue has not loaded yet, so nothing can be saved.'; return; }
  const form = e.currentTarget, fd = Object.fromEntries(new FormData(form)), toGithub = (e.submitter?.dataset.act ?? 'github') === 'github';
  let errs = {}, rec;
  if (toGithub) {
    ({ rec, errors: errs = {} } = buildRecord(fd, data.collections));
    if (rec && allItems().some((i) => i.id === rec.id)) { errs = { name: `“${rec.name}” is already in the catalogue. Search for it, or use a different name.` }; rec = null; }
  } else { // keeping it in this browser only: the old, lighter rules
    if (!fd.name.trim()) errs.name = 'Write the name of the tool or reference.';
    if (fd.url.trim() && !safeUrl(fd.url.trim())) errs.url = 'Write a full link that starts with https://';
    if (!fd.what.trim()) errs.what = 'Say in a sentence what it is.';
  }
  for (const k of FIELDS) {
    $(`#e-${k}`).textContent = errs[k] ?? '';
    form.elements[k].setAttribute('aria-invalid', String(Boolean(errs[k])));
  }
  const bad = FIELDS.filter((k) => errs[k]);
  if (bad.length) { status.textContent = `${bad.length} ${bad.length === 1 ? 'field needs' : 'fields need'} fixing.`; form.elements[bad[0]].focus(); return; }
  if (toGithub) {
    const url = newFileUrl(REPO, rec);
    if (url.length > 7500) { status.textContent = 'This entry is too long to send in a link. Shorten the text and try again.'; return; }
    window.open(url, '_blank', 'noopener');
    status.replaceChildren('GitHub opened in a new tab. There, choose “Commit changes…”, then “Create pull request”. If nothing opened, ', h('a', { href: url, target: '_blank', rel: 'noopener' }, 'open it here'), '.');
    return;
  }
  const item = cleanItem({ name: fd.name, cat: fd.cat, url: fd.url, group: fd.group, tags: fd.tags, desc: [fd.what, fd.why].filter(Boolean).join(' ') }, data.collections);
  if (!item) { status.textContent = 'That item could not be saved. Check the fields and try again.'; return; }
  userItems.push(item);
  if (!store.write(userItems)) { userItems.pop(); status.textContent = 'Could not save: this browser is blocking storage.'; return; }
  form.reset(); formDefaults(); setGroups(); status.textContent = ''; $('#addDlg').close(); render(); say(`Saved “${item.name}” to my additions.`);
}
$('#export').addEventListener('click', () => {
  if (!userItems.length) return say('You have not added anything yet, so there is nothing to export.');
  const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, items: userItems }, null, 1)], { type: 'application/json' }));
  h('a', { href: url, download: 'arsenal-my-additions.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); say(`Exported ${userItems.length} ${userItems.length === 1 ? 'item' : 'items'}.`);
});
$('#import').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  if (!data) return say('The catalogue has not loaded yet, so nothing was imported.');
  if (file.size > 1_000_000) return say('That file is over 1 MB, so nothing was imported.');
  try {
    const parsed = JSON.parse(await file.text());
    const list = Array.isArray(parsed) ? parsed : parsed.items;
    if (!Array.isArray(list)) throw new Error('unexpected shape');
    const key = (i) => `${i.name.toLowerCase()}|${safeUrl(i.url) ? linkLabel(i.url) : ''}`, seen = new Set(allItems().map(key));
    let added = 0, skipped = 0;
    const next = [...userItems]; // all-or-nothing: only replace the live list once the save worked
    for (const raw of list.slice(0, 500)) {
      const c = cleanItem(raw, data.collections);
      if (!c || seen.has(key(c))) { skipped++; continue; }
      seen.add(key(c)); next.push(c); added++;
    }
    if (added) {
      if (!store.write(next)) return say('Could not save: this browser is blocking storage.');
      userItems = next;
    }
    render(); say(`Imported ${added}, skipped ${skipped} (invalid or already here).`);
  } catch { say('That file is not a valid export from this page, so nothing was imported.'); }
});

/* wiring */
function buildChrome() {
  const add = (id, label) => {
    const n = h('span', { class: 'n' }, '0');
    const btn = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', onclick: () => setFilters({ c: id }) }, label, n, h('span', { class: 'sr' }, ' items'));
    chipEls[id] = { btn, n }; return btn;
  };
  $('#chips').replaceChildren(add('', 'All'), ...Object.entries(data.collections).map(([id, name]) => add(id, name)));
  $('#cost').append(...Object.entries(COSTS).map(([k, v]) => h('option', { value: k }, v)));
  $('#f-cat').append(...Object.entries(data.collections).map(([k, v]) => h('option', { value: k }, v)));
  $('#f-kind').append(...KINDS.filter((k) => k !== 'paper').map((k) => h('option', { value: k }, k))); // papers need authors and a year: submit those as a hand-written pull request
  $('#f-cost').append(...Object.entries(COSTS).map(([k, v]) => h('option', { value: k }, v)));
  $('#f-status').append(...Object.entries(STATUSES).map(([k, v]) => h('option', { value: k }, v)));
  $('#f-cat').addEventListener('change', setGroups);
  formDefaults(); setGroups();
  const verified = data.items.filter((i) => i.verified).length;
  $('#facts').replaceChildren(...[[data.items.length, 'items'], [verified, 'with a cited source'], [Object.keys(data.collections).length, 'collections']]
    .map(([n, t]) => h('div', { class: 'stat', role: 'listitem' }, h('span', { class: 'stat__n' }, String(n)), h('span', { class: 'stat__t' }, t))));
  $('#hq').placeholder = `Search ${data.items.length} tools, e.g. mcp`;
  $('#try').append(...['agents', 'open-source', 'security', 'figma'].map((t) => h('button', { class: 'tag', type: 'button', onclick: () => { $('#hq').value = t; heroSearch(t); } }, t)));
  $('#wall').replaceChildren(...data.items.filter((i) => i.icon).filter((i, n, a) => a.findIndex((x) => x.icon === i.icon) === n).slice(0, 24)
    .map((i) => h('button', { class: 'wallbtn', type: 'button', 'aria-label': `Details for ${i.name}`, onclick: () => openDetails(i) }, mark(i))));
  const uniqIcon = (i, n, a) => a.findIndex((x) => x.icon === i.icon) === n;
  $('#tiles').replaceChildren(...Object.entries(data.collections).map(([id, name]) => {
    const its = data.items.filter((i) => i.cat === id), icons = its.filter((i) => i.icon).filter(uniqIcon).slice(0, id === 'build' ? 9 : 5);
    return h('button', { class: 'tile', type: 'button', 'data-c': id,
      onclick: () => setFilters({ c: id }) },
      h('span', { class: 'tile__n' }, String(its.length)), h('span', { class: 'tile__name' }, name), h('span', { class: 'tile__d' }, BLURB[id] ?? ''),
      icons.length ? h('span', { class: 'tile__icons', 'aria-hidden': 'true' }, icons.map(mark)) : null);
  }));
  // the marquee shows real tool names only (kit rule: real words, never invented clients)
  $('#mq').replaceChildren(...data.items.filter((i) => i.icon).filter(uniqIcon).slice(0, 14).map((i) => h('li', {}, i.name.split(/\s*[(/]/)[0])));
  $('#updated').textContent = `Catalogue rebuilt ${fmtDate(data.generated)}.`;
  built = true;
}

let timer;
function heroSearch(q) { $('#q').value = q; setFilters({ q }); }
$('#hsearch').addEventListener('submit', (e) => { e.preventDefault(); heroSearch($('#hq').value.trim()); });
$('#q').addEventListener('input', (e) => { clearTimeout(timer); timer = setTimeout(() => setFilters({ q: e.target.value }), 250); });
$('#q').addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.value) { e.target.value = ''; setFilters({ q: '' }); } });
$('#cost').addEventListener('change', (e) => setFilters({ cost: e.target.value }));
$('#verified').addEventListener('change', (e) => setFilters({ v: e.target.checked }));
$('#clear').addEventListener('click', clearAll);
$('#add').addEventListener('click', () => {
  if (!data) return say('The catalogue has not loaded yet, so nothing can be added.');
  $('#addStatus').textContent = '';
  for (const k of FIELDS) { $(`#e-${k}`).textContent = ''; $('#addForm').elements[k].removeAttribute('aria-invalid'); }
  setGroups();
  $('#addDlg').showModal(); $('#f-name').focus();
});
$('#addForm').addEventListener('submit', submitAdd);
for (const d of document.querySelectorAll('dialog')) {
  // the add form ignores backdrop clicks so a stray click cannot throw away typed text
  d.addEventListener('click', (e) => { if ((e.target === d && d.id !== 'addDlg') || e.target.closest('[data-close]')) d.close(); });
}
document.addEventListener('keydown', (e) => {
  // a modifier shortcut: single-key shortcuts such as "/" can be triggered by speech input (WCAG 2.1.4)
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !e.defaultPrevented && !(e.target instanceof Element && e.target.closest('dialog'))) { e.preventDefault(); $('#q').focus(); }
});
// unknown collection or cost values in the URL are dropped, so they cannot silently filter everything out
const clean = (f) => ({ ...f, c: Object.hasOwn(data.collections, f.c) ? f.c : '', cost: Object.hasOwn(COSTS, f.cost) ? f.cost : '' });
window.addEventListener('hashchange', () => {
  if (location.hash && !location.hash.includes('=')) return; // "#top" (skip link, back to top) is not a filter
  filters = parseHash(location.hash);
  if (built) { filters = clean(filters); syncInputs(); render(); }
});

async function start() {
  try {
    const r = await fetch('data/arsenal.json');
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    data = await r.json();
  } catch (err) {
    $('#results').replaceChildren(h('div', { class: 'alert', role: 'alert' },
      h('p', {}, `The catalogue data could not be loaded (${err.message}). Check your connection and try again.`),
      h('button', { class: 'btn btn--primary', type: 'button', onclick: start }, 'Try again')));
    return;
  }
  // a saved item whose collection no longer exists moves to Saves instead of being dropped (and later erased)
  userItems = store.read().map((r) => cleanItem(r && typeof r === 'object' ? { ...r, cat: Object.hasOwn(data.collections, r.cat) ? r.cat : 'saves' } : null, data.collections, typeof r?.id === 'string' ? r.id : undefined)).filter(Boolean);
  if (!built) buildChrome();
  filters = clean(filters);
  syncInputs(); render();
  // a shared link such as #q=ui&c=agents opens on its results, not on the hero
  if (filters.q || filters.c || filters.cost || filters.v) requestAnimationFrame(() => toResults('auto'));
  decorate();
}

/* decoration from the taste-skill kit: the hero ground and two moments. The page is complete without them, so a failure only logs. */
let fxMod;
const fxPalette = () => {
  const s = getComputedStyle(document.documentElement), g = (n) => s.getPropertyValue(n).trim();
  return { bg: g('--p-bg'), surface: g('--p-surface'), ink: g('--p-ink'), muted: g('--p-muted'), accent: g('--glow'), accentInk: g('--p-bg') };
};
async function decorate() {
  try {
    const [m, fx] = await Promise.all([import('./assets/moments/moments.js'), import('./assets/effects/fx.js')]);
    fxMod = fx.default;
    await Promise.all([m.mountAll(document), fxMod.mountAll(document, fxPalette())]);
  } catch (err) { console.warn('decoration skipped:', err.message); }
}
/* collection chips: the wheel and the edge buttons scroll them sideways, and the edge fade follows what is hidden */
(() => {
  const box = $('#chips'), wrap = box.parentElement;
  const sync = () => {
    const max = box.scrollWidth - box.clientWidth;
    wrap.dataset.l = String(box.scrollLeft > 4); wrap.dataset.r = String(box.scrollLeft < max - 4);
  };
  box.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(box);
  new MutationObserver(sync).observe(box, { childList: true });
  box.addEventListener('wheel', (e) => {
    const max = box.scrollWidth - box.clientWidth;
    if (max <= 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if ((e.deltaY < 0 && box.scrollLeft <= 0) || (e.deltaY > 0 && box.scrollLeft >= max - 1)) return; // at the end: let the page scroll
    e.preventDefault(); box.scrollBy({ left: e.deltaY });
  }, { passive: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  wrap.querySelectorAll('.chipnav').forEach((b) => b.addEventListener('click', () =>
    box.scrollBy({ left: (b.dataset.dir === 'l' ? -1 : 1) * box.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' })));
  sync();
})();
start();
