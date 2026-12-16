// Compare page: two or three entries side by side. Reads /api/v1/entries.json; the choice lives in ?ids=a,b,c.
// Everything is built with DOM methods and textContent, never innerHTML, because the text is community-written.
const MAX = 3, SAFE_ID = /^[a-z0-9][a-z0-9-]*$/;
const $ = (id) => document.getElementById(id);
const COST = { free: 'Free', freemium: 'Freemium', paid: 'Paid', 'open-source': 'Open source', 'source-available': 'Source available', unknown: 'Unknown' };
const ROWS = [
  ['What it is', (e) => e.summary], ['When to use it', (e) => e.when_to_use], ['Collection', (e) => e.collection_name], ['Group', (e) => e.group], ['Type', (e) => e.kind],
  ['Cost', (e) => COST[e.cost] ?? e.cost], ['Price', (e) => e.price], ['Licence', (e) => e.license], ['Status', (e) => e.status], ['Platforms', (e) => e.platforms?.join(', ')],
  ['Tags', (e) => e.tags?.join(', ')], ['Listed on', (e) => e.verified], ['Review', (e) => (e.trust === 'reviewed' ? 'Reviewed by the maintainer' : 'Listed, not yet reviewed')],
];

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
// only https links and our own /t/ pages become hrefs
const link = (href, label, cls) => el('a', { ...(/^https:\/\/|^\/t\/[a-z0-9-]+\/$/.test(href ?? '') ? { href } : {}), textContent: label, className: cls ?? '', rel: 'noopener noreferrer' });

async function main() {
  let entries;
  try {
    const r = await fetch('/api/v1/entries.json');
    if (!r.ok) throw new Error(String(r.status));
    entries = (await r.json()).items;
  } catch { $('cmp-msg').textContent = 'The catalogue could not be loaded. Reload the page to try again.'; $('cmp-out').replaceChildren(); return; }
  const byId = new Map(entries.map((e) => [e.id, e]));
  const byName = new Map(entries.map((e) => [e.name.toLowerCase(), e]));
  $('cmp-list').append(...entries.map((e) => el('option', { value: e.name })));

  const params = new URLSearchParams(location.search);
  let picked = [...new Set((params.get('ids') ?? '').split(',').filter((x) => SAFE_ID.test(x) && byId.has(x)))].slice(0, MAX);

  const say = (t) => { $('cmp-msg').textContent = t; };
  const sync = () => history.replaceState(null, '', picked.length ? `?ids=${picked.join(',')}` : location.pathname);

  function draw() {
    sync();
    $('cmp-chips').replaceChildren(...picked.map((id) => {
      const b = el('button', { type: 'button', textContent: 'Remove', className: 'chip__x' });
      b.setAttribute('aria-label', `Remove ${byId.get(id).name}`);
      b.addEventListener('click', () => { picked = picked.filter((x) => x !== id); say(`${byId.get(id).name} removed.`); draw(); });
      return el('li', { className: 'chip' }, byId.get(id).name, ' ', b);
    }));
    const out = $('cmp-out');
    if (picked.length < 2) { out.replaceChildren(el('p', { textContent: picked.length ? 'Add one more entry to compare.' : 'No entries yet. Add two or three to compare them.' })); return; }
    const es = picked.map((id) => byId.get(id));
    const head = el('tr', {}, el('td'), ...es.map((e) => el('th', { scope: 'col' }, link(`/t/${e.id}/`, e.name))));
    const body = ROWS.map(([label, get]) => el('tr', {}, el('th', { scope: 'row', textContent: label }), ...es.map((e) => el('td', { textContent: get(e) ?? '—' }))));
    const open = el('tr', {}, el('th', { scope: 'row', textContent: 'Official page' }), ...es.map((e) => el('td', {}, link(e.url, `Open ${e.name}`, 'btn btn--2'))));
    const table = el('table', { className: 'cmp__table' }, el('caption', { textContent: `Comparison of ${es.map((e) => e.name).join(', ')}` }), el('thead', {}, head), el('tbody', {}, ...body, open));
    out.replaceChildren(el('div', { className: 'cmp__scroll' }, table));
  }

  function add() {
    const v = $('cmp-add').value.trim().toLowerCase();
    if (!v) return;
    const e = byName.get(v) ?? (SAFE_ID.test(v) ? byId.get(v) : undefined);
    if (!e) { say(`No entry is named "${$('cmp-add').value.trim().slice(0, 60)}". Pick one from the suggestions.`); return; }
    if (picked.includes(e.id)) { say(`${e.name} is already in the comparison.`); return; }
    if (picked.length >= MAX) { say(`You can compare up to ${MAX} entries. Remove one first.`); return; }
    picked.push(e.id); $('cmp-add').value = ''; say(`${e.name} added.`); draw();
  }

  $('cmp-btn').addEventListener('click', add);
  $('cmp-add').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); add(); } });
  $('cmp-add').disabled = $('cmp-btn').disabled = false;
  draw();
}
main();
