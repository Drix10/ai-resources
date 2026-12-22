---
name: ai-news
description: Answers questions about recent AI news, model releases, product launches, lab updates, startup funding rounds, acquisitions, research papers, and AI policy—including phrasings like "what's new in AI", "latest on <model/company/topic>", "did <lab> release anything", "any news on <model>", "what happened at <company>", "who raised" / "has <startup> raised money", "what changed in <tool> this month", "catch me up on <topic>", "what's trending in AI", and "summarize this week in AI funding"—using the AI Resources daily briefings (blogs.drix10.com, CC BY 4.0) with cited sources. Use for recent AI developments or industry updates; do not use for general coding help, debugging, or conceptual explanations of how AI models work.
---

# AI news from the AI Resources briefings

The AI Resources knowledge base publishes daily briefings on AI models, companies, funding, tools and research. Each briefing groups several news items, each with key points and links to the original posts.

**When not to use:** Do not use this skill for general programming or debugging help, explaining how an AI model or algorithm works conceptually, writing code, or timeless/historical questions unrelated to recent AI news and industry updates.

## Pick the access path

1. **MCP server installed** (tools named `search_briefings`, `latest`, `latest_by_company`, `get_briefing`, `list_categories`, `topic`, `timeline`, `trending`, `weekly`): use those tools and skip the rest of this section.
   - For "what is trending / heating up in AI" questions, use `trending` (the names rising this week, with sample headlines and sources).
   - For "what's the latest on <company or theme>" questions, use `topic` (the full topic page gathering briefings by company or theme, with source links). If it answers `Unknown topic`, use `latest_by_company` with the name instead.
   - For model or product launch dates, or "what launched in <month>", use `timeline`. It keeps the latest 200 releases, dated by the source post, so an older month can be partial: search the archive too, and open the linked briefing before stating a launch date.
   - For how coverage evolved over recent weeks, use `weekly` (story counts, rising names with expected baselines, and most covered names).
   - If the installed server predates v1.3.0 and has no `trending` tool, use `/api/signals` below for trending questions instead of skipping them.
   - If it has no `topic`, `timeline` or `weekly` tool (before v1.4.0), use `latest_by_company` or the search below for those questions, and suggest updating the server.
2. **Otherwise use web fetch on the JSON API** (no key, CORS open):
   - Search: `https://blogs.drix10.com/api/articles?q=<words>&limit=10`
     - all words must match; keep queries to 1-3 distinctive words (`anthropic`, `series a`, `gemini`)
     - optional: `category=<slug>`, `since=YYYY-MM-DD`, `page=N`
   - Latest: `https://blogs.drix10.com/api/articles?limit=10` (add `category=<slug>` for one topic)
   - One briefing in full Markdown: `https://blogs.drix10.com/api/articles?slug=<slug or briefing URL>` (the item's `content`)
   - Categories and slugs: `https://blogs.drix10.com/api/categories`
   - Rising this week: `https://blogs.drix10.com/api/signals` — the names covered well above their usual level (`rising`, with sample headlines and links) and the most covered names (`mostCovered`), updated daily. Use it for "trending" questions; add `?category=<slug>` to keep the rising names covered in one category (their counts and samples stay archive-wide, and `mostCovered` is never filtered) and `?limit=<n>` to see past the default first 20. `stale: true` means no newer briefings: say the signals are from the week to `asOf`.
   - Each list item has `title`, `url`, `date`, `category`, `description`, `headlines` (every item in the briefing) and `sources` (`{title, url}`).
3. **Plain text instead of JSON**: `https://blogs.drix10.com/llms/<category-slug>.txt` lists a category's 50 newest briefings; `https://blogs.drix10.com/llms.txt` links them all.
4. **API down**: read raw Markdown on GitHub, `https://raw.githubusercontent.com/Drix10/ai-resources/main/<Category Name>/resources-<N>.md` (category folder names with spaces as `%20`; a higher N is newer). List a folder with `https://api.github.com/repos/Drix10/ai-resources/contents/<Category%20Name>`.

## How to answer

- For "latest"/"this week" questions, use `latest` or `since=` with a date about 7 days back. For "trending"/"heating up" questions, use `trending` (or `/api/signals`, with `?category=` for one topic); give each rising name's count this week and its usual count (`expected`; most covered names have no usual count), and say these are coverage counts, not predictions. For a named model, company or person, search its name first, then a broader term if nothing matches.
- Search matches item titles and each briefing's opening text, so a match may sit in `headlines` rather than the title. Fetch the full briefing (`slug=`) before quoting details from it.
- Report what the briefings say with their dates. Do not fill gaps from memory; say when the briefings do not cover something.
- Cite every claim: link the briefing `url`, and the original post from `sources` when there is one.
- End the answer with: `Data: github.com/Drix10/ai-resources (CC BY 4.0)`.
