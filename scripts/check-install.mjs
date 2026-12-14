// Checks every install command in data/arsenal.json: flags risky shapes and confirms that the npm / PyPI package it names exists.
// Usage: node scripts/check-install.mjs   (prints a report, writes nothing; only package names are sent to the public registries)
// shortcut: checks existence, not who owns the package or whether the latest release is safe; upgrade by pinning versions and reviewing publishers.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const items = JSON.parse(readFileSync(`${root}/data/arsenal.json`, 'utf8')).items.filter((i) => i.install);

const strip = (p) => p.replace(/^["']|["']$/g, '').replace(/\[[^\]]*\]$/, '').replace(/(?<=.)@[\w.^~*-]+$/, '').replace(/==.*$/, '');
const words = (cmd) => cmd.split(/\s+/).filter((w) => w && !w.startsWith('-'));

// returns [{ registry, pkg }] for the commands we can check, or [] for ones we cannot (brew, go, docker, claude, curl ...)
function packages(cmd) {
  const out = [];
  for (const part of cmd.split(/\s*&&\s*/)) {
    const w = words(part);
    if (w[0] === 'npx') out.push({ registry: 'npm', pkg: strip(w[1]) });
    else if (w[0] === 'npm' && ['i', 'install', 'add'].includes(w[1])) w.slice(2).forEach((p) => out.push({ registry: 'npm', pkg: strip(p) }));
    else if (w[0] === 'npm' && ['create', 'init'].includes(w[1])) out.push({ registry: 'npm', pkg: `create-${strip(w[2])}` });
    else if ((w[0] === 'pip' || w[0] === 'python') && w.includes('install')) w.slice(w.indexOf('install') + 1).forEach((p) => out.push({ registry: 'pypi', pkg: strip(p) }));
    else if (w[0] === 'uv' && w[1] === 'pip' && w[2] === 'install') w.slice(3).forEach((p) => out.push({ registry: 'pypi', pkg: strip(p) }));
    else if (w[0] === 'uv' && (w[1] === 'add' || (w[1] === 'tool' && w[2] === 'install'))) w.slice(w[1] === 'add' ? 2 : 3).forEach((p) => out.push({ registry: 'pypi', pkg: strip(p) }));
  }
  return out.filter((x) => x.pkg && !x.pkg.startsWith('http') && (!x.pkg.includes('/') || x.pkg.startsWith('@')));
}

const exists = async ({ registry, pkg }) => {
  const url = registry === 'npm' ? `https://registry.npmjs.org/${pkg.replace('/', '%2f')}` : `https://pypi.org/pypi/${pkg}/json`;
  try { return (await fetch(url, { signal: AbortSignal.timeout(15000) })).status; } catch { return 'error'; }
};

const risky = (cmd) => [/curl[^|]*\|\s*(ba)?sh/i, /wget[^|]*\|\s*(ba)?sh/i, /\bsudo\b/, /\beval\b/, /\brm\s+-rf\b/].some((re) => re.test(cmd));
let bad = 0, checked = 0;
const skipped = [];
for (const i of items) {
  const pk = packages(i.install);
  if (risky(i.install)) { bad++; console.log(`FLAG ${i.id}: risky shape -> ${i.install}`); }
  if (!pk.length) { skipped.push(i.id); continue; }
  for (const p of pk) {
    const s = await exists(p); checked++;
    if (s !== 200) { bad++; console.log(`MISSING ${i.id}: ${p.registry} package "${p.pkg}" -> HTTP ${s} (command: ${i.install})`); }
    await new Promise((r) => setTimeout(r, 120));
  }
}
console.log(`\n${items.length} install commands; ${checked} npm/PyPI packages checked; ${bad} problems.\nNot checkable here (brew, go, docker, claude, other): ${skipped.join(', ') || 'none'}`);
