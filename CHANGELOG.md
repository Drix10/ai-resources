# Changelog

What changed for people who use the data: the API, the MCP server, the digests and the pipeline. Newest first. The briefings themselves are added every day and are not listed here.

## Unreleased

### API (blog)
- `/api/articles` accepts `until` and `source` filters, and answers a bad `category`, `since`, `until`, `limit`, `sort` or `page` with a 400 that says what was wrong.
- `/api/signals` accepts `category` and filters both rising and most-covered names by it (an unknown category is a 400). Most-covered names now carry their `categories`, and no longer repeat names that are already rising.
- `/api/health` reports archive counts and the newest briefing date.
- Per-category RSS feeds at `/categories/<slug>/feed.xml`; `/sitemap.xml` is a single cached route; unknown `/og/<slug>` pages are a 404.
- Search matches the start of words (`agent` finds `agents`).

### MCP server 1.4.0
- New tool `weekly(weeks?)` reading the last 1-12 weeks (default 4) from `signals/history.json`.
- New tools `topic(name)` and `timeline(month?)`. A topic can be named as on the site ("Mistral AI") or by slug.
- `latest`, `search_briefings` and `latest_by_company` accept `page`. Only `latest` and `search_briefings` accept `until` and `source`. `trending` takes a category.
- `topic`, `timeline`, `weekly` and `get_briefing` for a digest retry a busy GitHub (429, 5xx, timeouts) and reuse the cache, like the API tools.
- A stalled response body is retried. When embedding the server, use `createServer({ timeoutMs })` to change the request timeout. The CLI uses the 10-second default.

### Pipeline
- The fact gate accepts number words, multipliers, `v`-prefixed versions and unit spellings, and checks months named in a briefing against its source.
- Briefing numbers continue past every run branch, and the branch list is fetched once per batch.
- A page declared windows-1252 is decoded correctly on Node 20.
- DEV.to cross-posting is removed: the pipeline no longer queues or posts copies (`DEVTO_API_KEY`, `DEVTO_AUTO_PUBLISH` and `SYNDICATION_QUEUE_PATH` are gone; `config.syndication` is now `config.blog`).
- Each X list is read back to its last finished read (36 hours the first time), not just its newest 40 posts, and the best posts of that whole window are picked. A folder with too few good posts keeps them for the next run instead of skipping them.
- A list read that stops early because X stopped loading no longer moves the read window past the posts it missed, and sources the writer lost to a network error are read and tried again next run.
- Topic pages and the timeline come out the same whatever order the archive is read in.

### Repository
- CI runs the blog (Node 24) and pipeline (Node 20) tests on pull requests; the MCP tests already ran.
- Dependency advisories cleared in `mcp/` and for `undici` and `ws` in `pipeline/`.
