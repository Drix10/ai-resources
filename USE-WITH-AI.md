# Use AI Resources from your AI agent

Translations: [हिन्दी](docs/i18n/USE-WITH-AI.hi.md)

Give Claude, Cursor, VS Code, Windsurf or any agent a dated, sourced AI news layer: what shipped, who raised, what the numbers were, with the link to the post it came from. Pick the path that fits your tool. No key, no account.

| Path | Best for | Setup |
| --- | --- | --- |
| [MCP server](#mcp-server) | Claude Code, Claude Desktop, Cursor, VS Code, Windsurf | one command or one JSON block |
| [Agent Skill](#agent-skill) | Claude Code and other Skill-aware agents | copy one folder |
| [JSON API](#json-api) | your own code, custom GPT actions, scripts | none, CORS open |
| [llms.txt](#llmstxt) | any LLM that can read a URL | none |
| [RSS](#rss) | feed readers, automations | none |
| [Raw Markdown](#raw-markdown) | RAG, evals, offline indexes, the full 100,000+ briefing archive | `git clone` |

Everything is CC BY 4.0. When you show the data, credit it as `Data: github.com/Drix10/ai-resources (CC BY 4.0)`; the MCP server and the Skill add that line for you.

## MCP server

Code in [`mcp/`](mcp/). Tools:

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

It is on npm as [`ai-resources-mcp`](https://www.npmjs.com/package/ai-resources-mcp) and in the [official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.Drix10/ai-resources) as `io.github.Drix10/ai-resources`. It needs Node.js 18 or newer; no key, no account.

**Claude Code**

```bash
claude mcp add ai-resources -- npx -y ai-resources-mcp
```

**Claude Desktop** (Settings → Developer → Edit Config, `claude_desktop_config.json`), **Cursor** (`~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project) and **Windsurf** (`~/.codeium/windsurf/mcp_config.json`):

```json
{
  "mcpServers": {
    "ai-resources": { "command": "npx", "args": ["-y", "ai-resources-mcp"] }
  }
}
```

**VS Code** (`.vscode/mcp.json` in a workspace, or *MCP: Open User Configuration*):

```json
{
  "servers": {
    "ai-resources": { "type": "stdio", "command": "npx", "args": ["-y", "ai-resources-mcp"] }
  }
}
```

On Windows, if a client cannot start `npx`, use `"command": "cmd", "args": ["/c", "npx", "-y", "ai-resources-mcp"]`.

Optional settings: `AI_RESOURCES_API_URL`, the API base URL (default `https://blogs.drix10.com`), and `AI_RESOURCES_CACHE_TTL`, seconds to keep successful API responses in memory (default `300`; `0` turns the cache off). Needs Node 18 or later.

Try it: *"What did Anthropic announce this week? Cite the sources."*

## Agent Skill

[`skills/ai-news/SKILL.md`](skills/ai-news/SKILL.md) teaches an agent when and how to answer "what's new in AI", "latest on <model or company>" and "who raised" questions from the briefings, with citations. It uses the MCP tools when they are installed and the JSON API when they are not.

Claude Code, for every project:

```bash
git clone --depth 1 https://github.com/Drix10/ai-resources
mkdir -p ~/.claude/skills
cp -r ai-resources/skills/ai-news ~/.claude/skills/
```

For one project only, copy it to `.claude/skills/ai-news/` in that project instead. On Windows (PowerShell): `Copy-Item -Recurse ai-resources\skills\ai-news $HOME\.claude\skills\`.

Other agents that read `SKILL.md` folders work the same way; for chat apps without Skills, paste the body of `SKILL.md` into the custom instructions.

Using ChatGPT, Gemini or another chat app? See [skills/ai-news/README.md](skills/ai-news/README.md) for tested setup steps.

## JSON API

Base URL `https://blogs.drix10.com`. Open CORS, no key required. Responses are JSON except for the SVG badge. It covers the briefings published on the blog (over 3,000, growing with every run); the full archive is in this repository.

Machine-readable spec: [`openapi.yaml`](openapi.yaml) (OpenAPI 3.1) — import it into a custom GPT Action, Postman or a client generator.

| Request | Returns |
| --- | --- |
| `GET /api/articles?q=<words>&category=<slug>&since=YYYY-MM-DD&until=YYYY-MM-DD&source=<x-handle>&limit=<n>&page=<n>` | `{ items, total, page, limit, totalPages, license }`, newest first. `since`/`until` bound dates inclusive and `source` keeps briefings citing an X post from that handle. All words in `q` must match, but only English letters and digits are searched, and only the first 8 words (first 100 characters) count; every parameter is optional. |
| `GET /api/articles?slug=<slug or article URL>` | One item, plus `content` (the full Markdown). |
| `GET /api/health` | `{ ok, newestBriefing, briefings, signalsAsOf }` gives the briefing count and freshness of the archive and signals. Dates can be `null`. |
| `GET /api/categories` | `{ items: [{ name, slug, count, url, llms }] }` |
| `GET /api/badge/{name}` | SVG badge showing the weekly story count for a model, company or product (1-40 characters). Shows `no data` if the name is absent from both signal lists. |
| `GET /api/signals?category=<slug>&limit=<n>` | `{ asOf, stale, stories, rising: [{ name, stage, stories, expected, weeks, accounts, categories, samples }], mostCovered: [{ name, stories, weeks, categories }] }`: the names covered well above their usual level this week (`new` or `rising`) and the most covered names, counted from the briefings and updated daily. `?category=` keeps the rising and most covered names covered in that category; an unknown category is a 400 listing the valid slugs. |

Each item: `title`, `url`, `slug`, `category`, `categorySlug`, `date`, `description`, `headlines` (every news item in the briefing) and `sources` (`[{ title, url }]`, the original posts).

```bash
curl "https://blogs.drix10.com/api/articles?q=anthropic&since=2026-10-01&limit=5"
curl "https://blogs.drix10.com/api/categories"
curl "https://blogs.drix10.com/api/signals?limit=5"
```

For a ready-to-use GitHub Action that posts newly rising names from `/api/signals` to Slack or Discord, see [`examples/alerts/`](examples/alerts/README.md).

## llms.txt

- [`https://blogs.drix10.com/llms.txt`](https://blogs.drix10.com/llms.txt): the index, linking every category.
- `https://blogs.drix10.com/llms/<category-slug>.txt`: the 50 newest briefings of one category, for example [`/llms/ai-developer-tools.txt`](https://blogs.drix10.com/llms/ai-developer-tools.txt). Slugs come from `/api/categories`.

## RSS

[`https://blogs.drix10.com/rss.xml`](https://blogs.drix10.com/rss.xml), for feed readers, Slack/Discord feed bots or email-digest services. To get it by email, see [Get new briefings by email](docs/guides/rss-to-email.md).

## Raw Markdown

The whole archive, 100,000+ briefings in 41 category folders, is plain Markdown in this repository:

```bash
git clone --depth 1 https://github.com/Drix10/ai-resources
```

One file: `https://raw.githubusercontent.com/Drix10/ai-resources/main/<Category Name>/resources-<N>.md` (spaces in the folder name as `%20`; a higher `N` is newer). Each file holds 5 to 12 briefings: a headline, a short summary, **Key Points** and the source links.

## Requests and bugs

Open an issue labelled [`mcp`](https://github.com/Drix10/ai-resources/issues?q=is%3Aissue+is%3Aopen+label%3Amcp) or [`skill`](https://github.com/Drix10/ai-resources/issues?q=is%3Aissue+is%3Aopen+label%3Askill), or pick one up; see [CONTRIBUTING.md](CONTRIBUTING.md).
