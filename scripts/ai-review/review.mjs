// Advisory AI review of the records in a pull request. Runs from the default branch (never PR code) and only READS the PR's
// record files as data. It posts or updates ONE comment. It cannot approve, label, merge or edit anything.
//   CI:     env GITHUB_TOKEN, GITHUB_REPOSITORY, ANTHROPIC_API_KEY, and HEAD_SHA (workflow_run) or PR_NUMBER (manual run)
//   local:  node scripts/ai-review/review.mjs --local data/records/jest.json [--dry-run]   (no GitHub; --dry-run skips the model)
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { validateRecord } from '../validate-record.mjs';
import { MARKER, MAX_RUNS, SAFE_ID, reviewOne, renderComment, buildPrompt, findCandidates, fetchPageText, SYSTEM, schema } from './core.mjs';

const MODEL = process.env.ARSENAL_REVIEW_MODEL || 'claude-opus-5-5'; // set ARSENAL_REVIEW_MODEL=claude-haiku-5-5 for a much cheaper review
const args = process.argv.slice(2), flag = (n) => args.includes(n), opt = (n) => args[args.indexOf(n) + 1];
const DRY = flag('--dry-run');
const catalogue = JSON.parse(readFileSync(new URL('../../data/arsenal.json', import.meta.url), 'utf8'));
const cats = Object.keys(catalogue.collections);

async function makeCallModel() {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  return async (system, user, sch) => {
    const res = await client.messages.create({
      model: MODEL, max_tokens: 4000, system,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: sch } },
      messages: [{ role: 'user', content: user }],
    });
    return { stop_reason: res.stop_reason, text: res.content.filter((b) => b.type === 'text').map((b) => b.text).join('') };
  };
}

async function main() {
  if (flag('--local')) return local(opt('--local'));
  const { GITHUB_TOKEN: tok, GITHUB_REPOSITORY: repo, ANTHROPIC_API_KEY: key, HEAD_SHA, PR_NUMBER } = process.env;
  if (!key && !DRY) { console.log('ANTHROPIC_API_KEY is not set: the AI review is switched off. Nothing to do.'); return; }
  if (!tok || !repo) throw new Error('GITHUB_TOKEN and GITHUB_REPOSITORY are required');
  const gh = async (path, init = {}, raw = false) => {
    const r = await fetch(path.startsWith('https://') ? path : `https://api.github.com/repos/${repo}${path}`, { ...init, headers: { authorization: `Bearer ${tok}`, accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(init.body ? { 'content-type': 'application/json' } : {}) } });
    if (!r.ok) throw new Error(`GitHub ${init.method ?? 'GET'} ${path.slice(0, 60)}: ${r.status}`);
    return raw ? r.text() : r.status === 204 ? null : r.json();
  };

  // which PR? workflow_run gives only the head commit (its pull_requests list is empty for forks), so match it against the open PRs
  let pr = PR_NUMBER && /^\d+$/.test(PR_NUMBER) ? await gh(`/pulls/${PR_NUMBER}`) : (await gh('/pulls?state=open&per_page=100')).find((p) => p.head.sha === HEAD_SHA);
  if (!pr) { console.log('No open pull request for this commit. Nothing to do.'); return; }
  const sha = pr.head.sha;
  const files = (await gh(`/pulls/${pr.number}/files?per_page=100`)).filter((f) => /^data\/records\/[a-z0-9-]+\.json$/.test(f.filename) && ['added', 'modified'].includes(f.status)).slice(0, 10);
  if (!files.length) { console.log('The PR changes no record files. Nothing to do.'); return; }

  const comments = await gh(`/issues/${pr.number}/comments?per_page=100`);
  const mine = comments.find((c) => c.body?.startsWith(MARKER) && c.user?.type === 'Bot');
  const prev = mine?.body.match(/sha=([a-f0-9]*) runs=(\d+)/);
  if (prev && prev[1] === sha && !PR_NUMBER) { console.log('This commit was already reviewed.'); return; }
  const runs = prev ? Number(prev[2]) : 0;
  if (runs >= MAX_RUNS && !PR_NUMBER) { console.log(`Already reviewed ${runs} times; not spending more on this PR.`); return; }

  const callModel = DRY ? null : await makeCallModel();
  const results = [];
  for (const f of files) {
    const id = basename(f.filename, '.json');
    let rec;
    try { const txt = await gh(f.contents_url, {}, true); if (txt.length > 6000) throw new Error('too large'); rec = JSON.parse(txt); } catch { results.push({ id, error: 'the record file could not be read as JSON' }); continue; }
    const errs = validateRecord(rec, basename(f.filename), catalogue.collections);
    if (errs.length) { results.push({ id, error: 'the record did not pass validation (see the PR check)' }); continue; }
    results.push(DRY ? { id, error: 'dry run' } : await reviewOne({ rec, items: catalogue.items, cats, callModel }));
    if (results.at(-1).detail) console.error(`${id}: ${results.at(-1).detail}`);
  }
  const body = renderComment({ results, sha, runs: runs + 1, model: MODEL });
  if (DRY) { console.log(body); return; }
  if (mine) await gh(`/issues/comments/${mine.id}`, { method: 'PATCH', body: JSON.stringify({ body }) });
  else await gh(`/issues/${pr.number}/comments`, { method: 'POST', body: JSON.stringify({ body }) });
  console.log(`Posted review for ${results.length} record(s) on PR #${pr.number}.`);
}

async function local(file) {
  const rec = JSON.parse(readFileSync(file, 'utf8'));
  if (!SAFE_ID.test(rec.id ?? '')) throw new Error('bad id');
  if (DRY) {
    const page = await fetchPageText(rec.url).catch((e) => ({ ok: false, reason: e.message }));
    const cand = findCandidates(rec, catalogue.items);
    console.log('--- page:', page.ok ? `ok, ${page.text.length} chars` : `unreadable (${page.reason})`, '| candidates:', cand.map((c) => c.id).join(', ') || 'none');
    console.log('--- user prompt ---\n' + buildPrompt(rec, page, cand, cats).slice(0, 2500) + '\n--- schema keys:', Object.keys(schema(cats).properties).join(', '));
    return;
  }
  const r = await reviewOne({ rec, items: catalogue.items, cats, callModel: await makeCallModel() });
  console.log(renderComment({ results: [r], sha: 'local', runs: 1, model: MODEL }));
}

main().catch((e) => { console.error(e.message); process.exit(1); });
