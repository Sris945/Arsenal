# Sri's Arsenal

A catalogue of tools, models, agent skills, papers and references worth keeping. Each entry says what it is, when to reach for it, what it costs, whether it is still maintained, and when it was last checked.

**1,000+ entries** in 12 collections: Build, UI & Design, AI platforms, Agents & skills, Data & Databases, DevOps & Cloud, Automation & No-code, Research, Security, Learning, Life and Saves.

## How it works

- One JSON file per entry in `data/records/`. These are the source of truth.
- `node scripts/build-data.mjs` validates every record and merges them into `data/arsenal.json`.
- `site/` is a static site (HTML, CSS and JavaScript, no framework) that loads that JSON. Search, collection filters and links are kept in the URL hash, so any view can be shared.

```
node scripts/build-data.mjs     # validate and build data/arsenal.json
node site/filter.test.mjs       # unit tests for the filter logic
node scripts/check-links.mjs    # check every link (slow; writes data/linkcheck.json)
```

## Entry format

See `scripts/validate-record.mjs` for the full rules. A minimal entry:

```json
{
  "id": "act",
  "name": "act",
  "cat": "build",
  "group": "CI & workflow",
  "kind": "tool",
  "url": "https://github.com/nektos/act",
  "what": "One line: what it is (20-200 characters).",
  "why": "When you would reach for it (20-300 characters).",
  "cost": "open-source",
  "status": "active",
  "tags": ["github-actions", "local-testing"],
  "source": "https://github.com/nektos/act",
  "verified": "2026-12-04"
}
```

## Trust levels

- `reviewed`: the maintainer checked the entry against its source. The maintainer sets it with `node scripts/mark-reviewed.mjs <id>...`, which edits only `trust` and `verified` in the record.
- `listed`: it passed the automated checks (valid format, link responds). Costs, licences and descriptions may still be wrong, so check before relying on them.
- `flagged`: a known risk.

## Contributing

The quickest way: click **Add item** on the site, fill the form and choose **Submit on GitHub**. It opens GitHub with your entry filled in.


Pull requests that add or fix an entry are welcome, and you only need a GitHub account. See [CONTRIBUTING.md](CONTRIBUTING.md) for the 3-minute flow. An automatic check runs on every pull request and says which field to fix; the maintainer reviews and merges, and the catalogue is rebuilt on merge.

## Trademarks and removal requests

Product names and logos belong to their owners and are shown only to identify the tools. This project is not affiliated with or endorsed by any listed tool or company. If you own a listed tool and want its entry or logo changed or removed, [open an issue](https://github.com/Sris945/Arsenal/issues/new?title=Listing%20change%20request) and it will be handled promptly.

## Use the data

- **Starter stacks:** short hand-picked lists at [/s/](https://ssarsenal.vercel.app/s/), from running local models to a Postgres data stack. They live in `data/stacks.json`; the build fails if a stack names an entry that does not exist.
- **Compare:** [/compare/](https://ssarsenal.vercel.app/compare/) puts two or three entries side by side.
- **JSON API:** read-only, no key, CORS open, CC0: [/api/](https://ssarsenal.vercel.app/api/). `/api/v1/entries.json` is everything; install commands are left out.
- **llms.txt:** [/llms.txt](https://ssarsenal.vercel.app/llms.txt) is the short index for language models, and `/llms-full.txt` lists every entry.
- **MCP server:** [mcp/](mcp/) lets an AI assistant search the catalogue.

## Licence

- **Code** (`scripts/`, `site/` except `site/data/`): [MIT](LICENSE).
- **Data** (`data/`, including every record, and `site/data/`): [CC0 1.0](LICENSE-DATA), public domain. Contributions to the data are accepted under the same dedication.
- Tool names and logos belong to their owners and are not covered by either licence.
