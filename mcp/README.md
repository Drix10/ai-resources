# ai-resources-mcp

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-drix10-ai-resources-0c54c55d/badge.svg)](https://www.tensorblock.co/mcp/servers/github-drix10-ai-resources-0c54c55d)

An MCP server that gives any AI agent the [AI Resources](https://github.com/Drix10/ai-resources) news layer: daily briefings on AI models, companies, funding rounds, tools and research, searchable and citable. It reads the public API of [blogs.drix10.com](https://blogs.drix10.com); no key needed.

| Tool | What it does |
| --- | --- |
| `search_briefings(query, category?, limit?, since?, until?, source?, page?)` | Keyword search, newest first. All words must match. `since` and `until` are `YYYY-MM-DD` bounds; `source` keeps briefings citing an X post from that handle (case-insensitive, `@` optional). `page` (1-1000) reads further pages; the result says `More:` when there are more. |
| `latest(category?, limit?, until?, source?, page?)` | The newest briefings, overall or for one category, optionally bounded by `until` or a cited X `source` handle. `page` (1-1000) reads further pages. |
| `latest_by_company(company, days?, limit?, page?)` | The newest briefings that mention one company, lab or product, within the last `days` (1-365, default 30). Use `page` (1-1000, default 1) to read more results for the same time window. |
| `get_briefing(id)` | Full Markdown of one briefing (URL or slug), with every source link. Also takes a GitHub digest link (`https://github.com/Drix10/ai-resources/blob/main/<Category>/resources-<N>.md`, the `https://raw.githubusercontent.com/...` form, or the bare `<Category>/resources-<N>.md` path); other GitHub or web URLs are not fetched. |
| `list_categories()` | Every category slug with its briefing count. |
| `topic(name)` | Full Markdown topic page gathering briefings by company or theme (slug or name, e.g. `openai`, `MCP`, `open-weight-models`), with source links. |
| `timeline(month?)` | Full release timeline of model and product launches with briefing links, or one month (`YYYY-MM` or `December 2026`). |
| `trending(category?, limit?)` | The names covered well above their usual level this week (models, companies, products), with weekly counts and sample headlines with source links, plus the most covered names. `category` keeps the rising and most covered names covered in one category (an unknown category is an error); counts stay archive-wide. Updated daily; says so when no newer briefings exist. |
| `weekly(weeks?)` | The last `weeks` (1-12, default 4) weeks of AI signals, newest first: story counts, rising names with expected baselines, and most covered names, from `signals/history.json`. |

Every result ends with its source link and `Data: github.com/Drix10/ai-resources (CC BY 4.0)`, so answers stay citable.

## Install

[![npm](https://img.shields.io/npm/v/ai-resources-mcp?label=npm&color=cb3837)](https://www.npmjs.com/package/ai-resources-mcp) · in the [official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.Drix10/ai-resources) as `io.github.Drix10/ai-resources`. Node.js 18+, no key, no account.

**Claude Code**

```bash
claude mcp add ai-resources -- npx -y ai-resources-mcp
```

**Claude Desktop** (`claude_desktop_config.json`), **Cursor** (`~/.cursor/mcp.json` or `.cursor/mcp.json`) and **Windsurf** (`~/.codeium/windsurf/mcp_config.json`):

```json
{
  "mcpServers": {
    "ai-resources": { "command": "npx", "args": ["-y", "ai-resources-mcp"] }
  }
}
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "ai-resources": { "type": "stdio", "command": "npx", "args": ["-y", "ai-resources-mcp"] }
  }
}
```

or from a terminal: `code --add-mcp "{\"name\":\"ai-resources\",\"command\":\"npx\",\"args\":[\"-y\",\"ai-resources-mcp\"]}"`

On Windows, if a client cannot start `npx`, use `"command": "cmd", "args": ["/c", "npx", "-y", "ai-resources-mcp"]`.

## Settings

`AI_RESOURCES_API_URL`: base URL of the API (default `https://blogs.drix10.com`). Node 18 or later.

`AI_RESOURCES_CACHE_TTL`: seconds to keep successful API responses in memory (default `300`; `0` turns the cache off). Network errors, HTTP 429 and 5xx responses are retried twice with a short backoff; `Retry-After` is honoured, capped at 3 seconds.

## The API underneath

Usable without MCP, from any HTTP client (CORS open, JSON):

- `GET /api/articles?q=&category=&since=&until=&source=&limit=&page=`: `{ items: [{ title, url, slug, category, categorySlug, date, description, headlines, sources: [{ title, url }] }], total, page, limit, totalPages, license }`
- `GET /api/articles?slug=<slug or URL>`: one item, plus `content` (full Markdown)
- `GET /api/categories`: `{ items: [{ name, slug, count, url, llms }] }`
- `GET /api/signals?category=&limit=`: `{ asOf, stale, stories, rising: [{ name, stage, stories, expected, weeks, accounts, categories, samples }], mostCovered: [{ name, stories, weeks, categories }] }`, the names rising this week (updated daily)
- `GET /llms.txt` and `GET /llms/<category-slug>.txt`: the latest 50 briefings of a category in llms.txt form

## Develop

```bash
git clone https://github.com/Drix10/ai-resources
cd ai-resources/mcp
npm ci
npm test          # node:test against a stubbed fetch
```

Issues labelled [`mcp`](https://github.com/Drix10/ai-resources/issues?q=is%3Aissue+is%3Aopen+label%3Amcp) are open for contributors; see [CONTRIBUTING.md](../CONTRIBUTING.md).

Code: [MIT](LICENSE). Data: [Drix10/ai-resources](https://github.com/Drix10/ai-resources), CC BY 4.0.
