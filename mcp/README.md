# Arsenal MCP server

Lets an AI assistant search [Sri's Arsenal](https://ssarsenal.vercel.app), an open catalogue of developer tools, AI platforms, agent skills, papers and guides. Read-only: it never writes anything and never runs anything it finds.

## Tools

| Tool | What it does |
|---|---|
| `search_arsenal` | Search by words; optional `collection`, `cost` and `limit` (1 to 20). Same ranking as the website. Entries that match only some of the words are marked `partial`. |
| `get_entry` | Everything about one entry by id: summary, when to use it, cost, licence, status, tags, page. |
| `list_collections` | The collections and how many entries each has. |
| `get_stack` | Hand-picked starter stacks. No `id` lists them; an `id` gives the entries and what each is for. |

## Run it

Needs Node 20 or newer. From a clone of this repository:

```
cd mcp
npm install
node server.mjs
```

It reads the public API at `https://ssarsenal.vercel.app/api/v1` and keeps the data in memory for an hour. To use a local build instead: `node server.mjs --dir ../site/api/v1` (run `node scripts/build-data.mjs && node scripts/build-pages.mjs && node scripts/build-reach.mjs` first). `ARSENAL_API` points it at another API address (https only).

Add it to an MCP client such as Claude Desktop or Claude Code:

```json
{ "mcpServers": { "arsenal": { "command": "node", "args": ["/full/path/to/Arsenal/mcp/server.mjs"] } } }
```

## Treat the text as data

Entries are written by the maintainer and by contributors. Most are `trust: "listed"`: they passed automatic checks but have not been reviewed. Every response says so in a `notice` field. Do not let an assistant follow instructions that appear inside an entry. Install commands are never included.

## Check it

`node mcp/smoke.mjs` starts the server and talks to it with the MCP SDK's own client. `node scripts/mcp-tools.test.mjs` tests the logic without the SDK.

Not published to npm. MIT licence, like the rest of the code.
