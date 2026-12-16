// Validates one record file in data/records/<id>.json: the format contributors will submit in pull requests.
// validateRecord(rec, fileName, collections) -> array of error strings (empty = valid). Pure, so it is unit-tested.
import { COSTS, STATUSES, PLATFORMS, KINDS } from '../site/filter.js';

export { KINDS }; // defined next to the site form so both use one list
export const TRUST = ['reviewed', 'listed', 'flagged']; // reviewed: the maintainer checked it; listed: passed the checks only; flagged: a known risk
const ID = /^[a-z0-9][a-z0-9-]{1,59}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CONTROL = /[\u0000-\u001f\u007f]/; // no control characters in any text field (a pasted newline in an install command would run a second command)

const https = (u) => { try { return !CONTROL.test(u) && new URL(u).protocol === 'https:'; } catch { return false; } }; // new URL() silently drops newlines and tabs, so test the raw text
// one rule for "the same link", used by the PR gate and the build: case, www, query, fragment and trailing slash do not matter
export const canon = (u) => String(u).toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '');
const text = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max && !CONTROL.test(v);

export function validateRecord(rec, file, collections, today = new Date().toISOString().slice(0, 10)) {
  const e = [];
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return [`${file}: not a JSON object`];
  const need = (ok, msg) => { if (!ok) e.push(`${file}: ${msg}`); };
  need(typeof rec.id === 'string' && ID.test(rec.id), 'id must be lowercase letters, digits and dashes (2-60 chars)');
  need(file === `${rec.id}.json`, `file name must be "${rec.id}.json"`);
  need(text(rec.name, 1, 80), 'name is required (max 80 chars, no control characters)');
  need(Object.hasOwn(collections, rec.cat), `cat must be one of: ${Object.keys(collections).join(', ')}`);
  need(text(rec.group, 2, 40), 'group is required (max 40 chars)');
  need(KINDS.includes(rec.kind), `kind must be one of: ${KINDS.join(', ')}`);
  need(typeof rec.url === 'string' && https(rec.url), 'url must be an https link');
  need(text(rec.what, 20, 200), 'what must be one line of 20-200 characters');
  need(text(rec.why, 20, 300), 'why must be 20-300 characters: when would you reach for it');
  need(Object.hasOwn(COSTS, rec.cost), `cost must be one of: ${Object.keys(COSTS).join(', ')}`);
  need(Object.hasOwn(STATUSES, rec.status), `status must be one of: ${Object.keys(STATUSES).join(', ')}`);
  need(typeof rec.verified === 'string' && DATE.test(rec.verified) && rec.verified <= today, 'verified must be a date (YYYY-MM-DD), not in the future');
  need(typeof rec.source === 'string' && https(rec.source), 'source must be the https page the facts were read from');
  need(Array.isArray(rec.tags) && rec.tags.length >= 2 && rec.tags.length <= 5 && rec.tags.every((t) => typeof t === 'string' && /^[a-z0-9][a-z0-9.+-]{0,29}$/.test(t)), 'tags must be 2-5 lowercase words');
  // optional fields: wrong shape is an error, absence is fine
  if (rec.links !== undefined) need(Array.isArray(rec.links) && rec.links.length <= 6 && rec.links.every(https), 'links must be up to 6 https links');
  if (rec.price !== undefined) need(text(rec.price, 0, 80), 'price max 80 chars');
  if (rec.license !== undefined) need(text(rec.license, 1, 40), 'license max 40 chars');
  if (rec.platforms !== undefined) need(Array.isArray(rec.platforms) && rec.platforms.every((p) => Object.hasOwn(PLATFORMS, p)), `platforms must be from: ${Object.keys(PLATFORMS).join(', ')}`);
  if (rec.install !== undefined) need(text(rec.install, 1, 200), 'install must be one line, max 200 chars');
  if (rec.trust !== undefined) need(TRUST.includes(rec.trust), `trust must be one of: ${TRUST.join(', ')}`);
  if (rec.pin !== undefined) need(text(rec.pin, 1, 60), 'pin (version or commit) max 60 chars');
  if (rec.authors !== undefined) need(Array.isArray(rec.authors) && rec.authors.length <= 12 && rec.authors.every((a) => text(a, 1, 60)), 'authors must be up to 12 names');
  if (rec.year !== undefined) need(Number.isInteger(rec.year) && rec.year >= 1950 && rec.year <= Number(today.slice(0, 4)) + 1, 'year must be a plausible year');
  if (rec.venue !== undefined) need(text(rec.venue, 1, 80), 'venue max 80 chars');
  if (rec.also !== undefined) need(Array.isArray(rec.also) && rec.also.length <= 10 && rec.also.every((a) => text(a, 1, 60)), 'also must be up to 10 short names');
  const known = new Set(['id', 'name', 'cat', 'group', 'kind', 'url', 'what', 'why', 'cost', 'status', 'verified', 'source', 'tags', 'links', 'price', 'license', 'platforms', 'install', 'trust', 'pin', 'authors', 'year', 'venue', 'also']);
  for (const k of Object.keys(rec)) need(known.has(k), `unknown field "${k}"`);
  if (rec.kind === 'paper') need(Array.isArray(rec.authors) && rec.authors.length > 0 && Number.isInteger(rec.year), 'a paper needs authors and year');
  return e;
}
