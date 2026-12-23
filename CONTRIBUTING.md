# Contributing

You can add a tool, paper, course or reference to the Arsenal, or fix an entry that is wrong. You only need a GitHub account; no install.

## Add or fix an entry (about 3 minutes)

1. Open [`data/records/`](data/records) and choose **Add file → Create new file**. To fix an entry, open its file and click the pencil icon. GitHub forks the repository for you.
2. Name the file `<id>.json`. The id is lowercase letters, digits and dashes, for example `my-tool.json`.
3. Paste this and fill it in (the rules are in [`scripts/validate-record.mjs`](scripts/validate-record.mjs)):

```json
{
  "id": "my-tool",
  "name": "My Tool",
  "cat": "build",
  "group": "Dev tooling",
  "kind": "tool",
  "url": "https://example.com/",
  "what": "One line saying what it is (20 to 200 characters).",
  "why": "When you would reach for it (20 to 300 characters).",
  "cost": "open-source",
  "status": "active",
  "tags": ["two", "to-five", "lowercase-tags"],
  "source": "https://example.com/about",
  "verified": "2026-12-14"
}
```

4. Choose **Propose changes**, then **Create pull request**.

## Rules

- `cat` is one of: build, ui, ai, agents, data, devops, automation, research, security, learning, life, saves.
- `cost` is one of: free, freemium, paid, open-source, source-available, unknown. `status` is one of: active, stale, archived, renamed, shut-down, unclear.
- `url` and `source` must be `https` links. `source` is the page you read the facts from.
- Say only what the source page says. If you are not sure of the cost or licence, use `"cost": "unknown"` and leave `license` out.
- Do not set `trust`. Every new entry starts as `listed`; only the maintainer marks one `reviewed`.
- A paper needs `authors` and `year`.
- One entry per pull request is easiest to review. At most 10 files per pull request, and only files in `data/records/`.
- Do not add affiliate or tracking links.

## What belongs here

Arsenal is a catalogue for developers: tools, libraries, frameworks, models, agent skills and servers, papers, courses and references that help people build software. Entries outside that scope are closed, even if they are good.

- **Say if you are connected to it.** If you build, own, sell or are paid to promote the thing you submit, say so in the pull request description. Being connected is not a reason to reject it; hiding it is.
- **No bulk promotion.** Submitting the same project to many lists, or submitting many pull requests at once, is treated as promotion and closed. Keep to one open pull request at a time.
- **Give the licence of the code**, not only of the content or documentation, when they differ. If the page does not say, use `"cost": "unknown"` and leave `license` out.
- **No claims we cannot check.** Medical, legal and financial claims need a source a reader can follow; we do not list tools whose main purpose is advice in those areas.
- The maintainer decides what is in scope, and may close a pull request without a long discussion.

## Your first pull request

GitHub holds the automatic check for a first-time contributor until the maintainer approves it, so the check can show "waiting for approval" for a while. That is normal, and nothing is wrong with your entry. A red "Vercel" status on a first pull request is also expected: the preview site needs the maintainer's authorisation and is not required to merge.

## What happens next

1. An automatic check runs on your pull request. It checks the fields above, that the id and link are not already in the catalogue, and that the link answers. A link that is blocked to bots is only a warning.
2. The maintainer reads the entry and merges it. Merging rebuilds the catalogue.
3. If the check fails, the message says which field to fix. Edit your file and the check runs again.
4. Two things only the maintainer changes: an `install` command, and the `url`, `links` or `source` of an entry that already exists. If your pull request touches them, the check stays red on purpose; say why in the description (for example "the old link is dead") and the maintainer will look.

## Licence

By contributing you agree that your entry is released under [CC0](LICENSE-DATA), the same as the rest of the data. Changes to code are under the [MIT licence](LICENSE); open an issue first for anything outside `data/records/`.
