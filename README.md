<div align="center">

<a href="https://blogs.drix10.com"><img src="assets/readme/banner.jpg" alt="AI Resources: your agent's memory of AI — what shipped, who raised, what the numbers were, plus what is accelerating. Every briefing checked against its source. 100,000+ briefings, 41 categories, 10,900+ commits since November 2024." width="100%"></a>

<a href="https://github.com/Drix10/ai-resources/stargazers"><img src="https://img.shields.io/github/stars/Drix10/ai-resources?style=flat-square&color=8b9cff&label=stars" alt="GitHub stars"></a>
<a href="https://github.com/Drix10/ai-resources/commits/main"><img src="https://img.shields.io/github/last-commit/Drix10/ai-resources?style=flat-square&color=3ecf8e&label=updated" alt="Last updated"></a>
<a href="https://www.npmjs.com/package/ai-resources-mcp"><img src="https://img.shields.io/npm/v/ai-resources-mcp?style=flat-square&logo=npm&color=cb3837&label=mcp%20server" alt="MCP server on npm"></a>
<a href="https://blogs.drix10.com/rss.xml"><img src="https://img.shields.io/badge/rss-feed-f5b544?style=flat-square&logo=rss&logoColor=white" alt="RSS feed"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-CC%20BY%204.0-262626?style=flat-square" alt="License: CC BY 4.0"></a>

<b><a href="https://blogs.drix10.com">Read it</a></b> · <b><a href="#-resource-categories">Browse 41 categories</a></b> · <b><a href="#use-it-from-your-ai-agent">Plug it into your agent</a></b> · <b><a href="https://github.com/search?q=repo%3ADrix10%2Fai-resources+MCP&type=code">Search the archive</a></b>

</div>

<table>
<tr>
<td width="25%" valign="top"><b>Checked against the source</b><br><sub>A number, unit, model version or name that is not in the source post gets the briefing rejected and rewritten.</sub></td>
<td width="25%" valign="top"><b>Every claim has a link</b><br><sub>The original post and the page it points to, copied by code, never written by the model.</sub></td>
<td width="25%" valign="top"><b>41 categories</b><br><sub>Models, dev tools, research and funding, plus robotics, climate, quantum, security and crypto.</sub></td>
<td width="25%" valign="top"><b>Ready for your agent</b><br><sub>MCP server, Agent Skill, JSON API and llms.txt. Plain Markdown under CC BY 4.0.</sub></td>
</tr>
</table>

## Three ways in

<table>
<tr>
<td width="55%"><a href="https://blogs.drix10.com"><img src="assets/readme/blog.jpg" alt="blogs.drix10.com: the newest digests first, a search box and every topic with its count" width="100%"></a></td>
<td width="45%" valign="top">
<h3><a href="https://blogs.drix10.com">Read it</a></h3>
The newest digests on <a href="https://blogs.drix10.com">blogs.drix10.com</a>, with search, topic pages and an <a href="https://blogs.drix10.com/rss.xml">RSS feed</a>. Or open any category <a href="#-resource-categories">below</a> and read its latest digest here on GitHub.
<br><br>
Star and watch the repo to get new digests as they land.
</td>
</tr>
<tr>
<td width="55%"><a href="USE-WITH-AI.md"><img src="assets/readme/agent.jpg" alt="Claude Code with the ai-resources MCP server: trending_movements answers what is heating up in AI, with sample headlines and source links" width="100%"></a></td>
<td width="45%" valign="top">
<h3><a href="#use-it-from-your-ai-agent">Ask it from your agent</a></h3>
Claude, Cursor, VS Code or Windsurf answer "what did Anthropic ship this week?" from the briefings, with dates and source links. No key, no account. <a href="#use-it-from-your-ai-agent">Setup for every client ↓</a>
<br><br>
<code>claude mcp add ai-resources -- npx -y ai-resources-mcp</code>
</td>
</tr>
<tr>
<td width="55%"><img src="assets/readme/clone.jpg" alt="Cloning the repo: one folder per category, grep across every briefing, and the first lines of a digest file" width="100%"></td>
<td width="45%" valign="top">
<h3>Clone it</h3>
100,000+ dated, sourced briefings in plain Markdown for RAG, evals or an offline index. Every <code>resources-NNN.md</code> holds 5 to 12 of them, like <a href="AI%20Developer%20Tools/resources-296.md">this one</a>.
<br><br>
<code>git clone --depth 1 https://github.com/Drix10/ai-resources</code>
</td>
</tr>
</table>

## What a briefing looks like

<a href="AI%20Developer%20Tools/resources-296.md"><img src="assets/readme/briefing.jpg" alt="Anatomy of a briefing: a headline with the number, two or three sentences of facts, the key figures pulled out, and links to the original post and the page it points to" width="100%"></a>
<p align="center"><sub>A real briefing from <a href="AI%20Developer%20Tools/resources-296.md">AI Developer Tools #296</a>. Every digest file holds 5 to 12 of these.</sub></p>


## Signals: what is accelerating in AI

<a href="https://blogs.drix10.com/signals"><img src="assets/readme/signals.jpg" alt="Signals page: topics whose briefing coverage climbs week over week, each with sample headlines and source links, plus the counting method" width="100%"></a>
<p align="center"><sub><a href="https://blogs.drix10.com/signals">Signals</a>, computed weekly: topics whose coverage climbs three weeks running. Trajectories, not predictions — and nothing on it is written by a model.</sub></p>

Briefings tell you what happened. Signals tells you what it means: which topics are accelerating, with the sample headlines and source links behind every call. Computed from counts only (one briefing = one vote), in the open: [`MOVEMENTS.md`](MOVEMENTS.md) in this repo, [`/api/signals`](https://blogs.drix10.com/api/signals) for code, and the `trending_movements` MCP tool for agents.

## Who it is for

- **Engineers building with AI.** What changed in models, inference, agents, MCP and dev tools, with the benchmark number and the link, in [AI Developer Tools](#ai-developer-tools) and [Tech Infrastructure](#tech-infrastructure).
- **Founders and investors.** Rounds, launches and revenue figures as they are announced, in [AI Companies and Ventures](#ai-companies-and-ventures), [VC Firms](#vc-firms) and [Founders and Entrepreneurs](#founders-and-entrepreneurs).
- **Researchers and students.** What the people in the field are publishing and arguing about, in [CS Academics](#cs-academics) and [Neuroscience and AI](#neuroscience-and-ai).
- **Anyone building RAG, agents or evals.** A 100,000-item corpus of dated, sourced AI news under CC BY 4.0.

Awesome lists are still the better pick for a vetted shortlist, and a newsletter for five editor-picked minutes a day. [COMPARISONS.md](COMPARISONS.md) lays out where this fits.

## Use it from your AI agent

Five ways to plug the briefings into an agent or your own code. None needs a key or an account. Full reference: **[USE-WITH-AI.md](USE-WITH-AI.md)**.

| Path | Best for | Setup |
| --- | --- | --- |
| [MCP server](#mcp-server) | Claude Code, Claude Desktop, Cursor, VS Code, Windsurf | one command or one JSON block |
| [Agent Skill](#agent-skill) | Claude Code and other Skill-aware agents | copy one folder |
| [JSON API](#json-api) | your own code, custom GPT actions, scripts | none, CORS open |
| [llms.txt and RSS](#llmstxt-and-rss) | any LLM that reads a URL, feed readers, bots | none |
| [Raw Markdown](#three-ways-in) | RAG, evals, offline indexes, all 100,000+ briefings | `git clone` |

### MCP server

<a href="https://www.npmjs.com/package/ai-resources-mcp"><img src="https://img.shields.io/npm/v/ai-resources-mcp?style=flat-square&logo=npm&color=cb3837&label=ai-resources-mcp" alt="ai-resources-mcp on npm"></a>
<a href="https://registry.modelcontextprotocol.io/v0/servers?search=io.github.Drix10/ai-resources"><img src="https://img.shields.io/badge/MCP%20Registry-io.github.Drix10%2Fai--resources-8b9cff?style=flat-square" alt="In the official MCP Registry"></a>
<img src="https://img.shields.io/badge/node-%3E%3D18-3ecf8e?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18 or newer">

Published on npm as [`ai-resources-mcp`](https://www.npmjs.com/package/ai-resources-mcp) (MIT, code in [`mcp/`](mcp/)). `npx` fetches it on first run, so there is nothing to install by hand.

| Tool | What it does |
| --- | --- |
| `search_briefings(query, category?, limit?, since?)` | Keyword search, newest first. All words must match. `since` is `YYYY-MM-DD`. |
| `latest(category?, limit?)` | The newest briefings, overall or for one category. |
| `get_briefing(id)` | Full Markdown of one briefing (URL or slug), with every source link. |
| `list_categories()` | Every category slug with its briefing count. |
| `trending_movements(limit?)` | Topics accelerating week over week (rising) or hot for one week (watch), with sample headlines and source links. |

Every result ends with its source link and `Data: github.com/Drix10/ai-resources (CC BY 4.0)`, so answers stay citable.

**Claude Code**

```bash
claude mcp add ai-resources -- npx -y ai-resources-mcp
```

<details>
<summary><b>Claude Desktop, Cursor, Windsurf</b></summary>

<br>

Add this to `claude_desktop_config.json` (Claude Desktop: Settings → Developer → Edit Config), `~/.cursor/mcp.json` or `.cursor/mcp.json` (Cursor), or `~/.codeium/windsurf/mcp_config.json` (Windsurf):

```json
{
  "mcpServers": {
    "ai-resources": { "command": "npx", "args": ["-y", "ai-resources-mcp"] }
  }
}
```

</details>

<details>
<summary><b>VS Code</b></summary>

<br>

In `.vscode/mcp.json`, or *MCP: Open User Configuration*:

```json
{
  "servers": {
    "ai-resources": { "type": "stdio", "command": "npx", "args": ["-y", "ai-resources-mcp"] }
  }
}
```

Or from a terminal:

```bash
code --add-mcp "{\"name\":\"ai-resources\",\"command\":\"npx\",\"args\":[\"-y\",\"ai-resources-mcp\"]}"
```

</details>

<details>
<summary><b>Windows, and other settings</b></summary>

<br>

If a client cannot start `npx` on Windows, use `"command": "cmd", "args": ["/c", "npx", "-y", "ai-resources-mcp"]`.

`AI_RESOURCES_API_URL` sets the API base URL (default `https://blogs.drix10.com`).

</details>

Then ask, for example:

- *"What did Anthropic announce this week? Cite the sources."*
- *"Latest five briefings in AI Developer Tools."*
- *"Who raised a Series A in AI this month, and how much?"*

### Agent Skill

[`skills/ai-news`](skills/ai-news/SKILL.md) teaches an agent when and how to answer "what's new in AI", "latest on &lt;model or company&gt;" and "who raised" questions from the briefings, with dates and citations. It uses the MCP tools when they are installed and falls back to the JSON API, then llms.txt, then raw Markdown on GitHub when they are not.

```bash
git clone --depth 1 https://github.com/Drix10/ai-resources
mkdir -p ~/.claude/skills
cp -r ai-resources/skills/ai-news ~/.claude/skills/
```

<details>
<summary><b>One project only, Windows, other agents</b></summary>

<br>

- **One project:** copy it to `.claude/skills/ai-news/` inside that project instead.
- **Windows (PowerShell):** `Copy-Item -Recurse ai-resources\skills\ai-news $HOME\.claude\skills\`
- **Other agents** that read `SKILL.md` folders work the same way. For chat apps without Skills, paste the body of `SKILL.md` into the custom instructions.

</details>

### JSON API

Base URL `https://blogs.drix10.com`. JSON, CORS open, no key. It covers the briefings published on the blog; the full archive is in this repository.

| Request | Returns |
| --- | --- |
| `GET /api/articles?q=&category=&since=&limit=&page=` | `{ items, total, page, limit, totalPages, license }`, newest first. All words in `q` must match; every parameter is optional. |
| `GET /api/articles?slug=<slug or URL>` | One item, plus `content` (the full Markdown). |
| `GET /api/categories` | `{ items: [{ name, slug, count, url, llms }] }` |

Each item has `title`, `url`, `slug`, `category`, `categorySlug`, `date`, `description`, `headlines` (every news item in the briefing) and `sources` (`[{ title, url }]`, the original posts).

```bash
curl "https://blogs.drix10.com/api/articles?q=anthropic&since=2026-10-01&limit=5"
curl "https://blogs.drix10.com/api/categories"
```

### llms.txt and RSS

- [`/llms.txt`](https://blogs.drix10.com/llms.txt): the index, linking every category.
- `/llms/<category-slug>.txt`: the 50 newest briefings of one category, for example [`/llms/ai-developer-tools.txt`](https://blogs.drix10.com/llms/ai-developer-tools.txt).
- [`/rss.xml`](https://blogs.drix10.com/rss.xml): for feed readers, Slack or Discord feed bots and email-digest services.

When you show the data anywhere, credit it as `Data: github.com/Drix10/ai-resources (CC BY 4.0)`. The MCP server and the Skill add that line for you.

## By the numbers

Counted from this repository on 29 October 2026. The archive only grows.

| | |
| ---: | --- |
| **100,000+** | briefings: a headline, two or three sentences and the key numbers, one per post |
| **10,800+** | digest files (`resources-NNN.md`) across **41 categories** |
| **10,900+** | commits since November 2024, all made by an automated pipeline |
| **14,000+** | briefings that link both the original post and the page it points to (every briefing since mid-2026) |
| **~2,000** | of them published as articles on [blogs.drix10.com](https://blogs.drix10.com) with search, topic pages, an [RSS feed](https://blogs.drix10.com/rss.xml) and [llms.txt](https://blogs.drix10.com/llms.txt) |

## How it is built

Nobody types these. A pipeline reads the hand-picked X lists for each category, writes one briefing per strong post, runs the fact gates, strips secrets, de-duplicates across categories and commits the batch here. The same run refreshes the category list below and publishes to the blog.

```mermaid
flowchart LR
    A["Hand-picked X lists (41 categories)"] --> B["One briefing per post"]
    B --> C["Fact gates: numbers, units, versions and names must be in the post; links copied by code"]
    C --> D["resources-NNN.md committed here"]
    D --> E["blogs.drix10.com: search, topic pages, RSS, llms.txt"]
```

The pipeline and the blog are both in this repository, MIT-licensed: [`pipeline/`](pipeline) (run your own copy on your own lists) and [`blog/`](blog).

**Known limits:** briefings are machine-written from public posts and can still be wrong; check the linked source before you rely on a number. Part of the older archive (2024 to mid-2026) predates source links. Coverage follows the hand-picked lists, blind spots included. Inclusion is not endorsement.

## Contribute

A pipeline writes the briefings. People pick the sources and fix what it gets wrong. Ways in:

- **Pick up a [good first issue](https://github.com/Drix10/ai-resources/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)**: MCP server tools, Skill phrasings, guides, examples, translations.
- **[Suggest a source](https://github.com/Drix10/ai-resources/issues/new?template=suggest-source.yml)** (an X account, list or site) or **[report a wrong fact](https://github.com/Drix10/ai-resources/issues/new?template=wrong-fact.yml)** with the briefing link.
- **Ask, share what you built, or float an idea** in [Discussions](https://github.com/Drix10/ai-resources/discussions).

[CONTRIBUTING.md](CONTRIBUTING.md) has the details, including what not to edit by hand. Content is CC BY 4.0; the code (the MCP server, the pipeline and the blog) is MIT. If you use the archive in research, [CITATION.cff](CITATION.cff) has the citation.

## Star history

<a href="https://star-history.com/#Drix10/ai-resources&Date"><img src="https://api.star-history.com/svg?repos=Drix10/ai-resources&type=Date" alt="Star history of Drix10/ai-resources" width="600" /></a>

## About the curator

Built and maintained by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, an AI systems engineer and 1x acquired founder (ReeF, acquired August 2024) based in Bengaluru. Founder of CosLynx.com, AI systems architect on Canopy @ Founders, Inc., Backdrop Build v4 and v6 finalist. More writing at [blogs.drix10.com](https://blogs.drix10.com).

<!-- drix10-footer -->
---

<div align="center">

**Built by [Drishtant Ghosh (Drix10)](https://drix10.com)** · AI systems engineer and 1x acquired founder, Bengaluru

[Portfolio](https://drix10.com) · [LinkedIn](https://www.linkedin.com/in/drix10) · [X](https://x.com/DrishtantGhosh) · [Blog](https://blogs.drix10.com) · [All projects](https://github.com/Drix10)

<sub>More from Drix10: [Agent Flow](https://github.com/Drix10/agent-flow) (guardrails for AI coding agents) · [MiroHedge](https://github.com/Drix10/hypothesis-arena) (AI-assisted systematic fund) · [Guardian](https://github.com/Drix10/guardian-gpt) (UPI scam interceptor) · [Sentinel](https://github.com/Drix10/sentinal) (AI security CLI) · [Keystroke-LLM](https://github.com/Drix10/keystroke-llm) (NumPy transformer on a keyboard)</sub>

</div>

---

## 📚 Resource Categories

**11,727 digests in 41 categories.** Each category shows its newest headlines; jump to one:

<sub>[AI Developer Tools](#ai-developer-tools) · [AI Leaders and Thinkers](#ai-leaders-and-thinkers) · [AI Companies and Ventures](#ai-companies-and-ventures) · [CS Academics](#cs-academics) · [Tech VIPs](#tech-vips) · [VC Firms](#vc-firms) · [Devs, Designers, DevRel](#devs-designers-devrel) · [Tech Infrastructure](#tech-infrastructure) · [Founders and Entrepreneurs](#founders-and-entrepreneurs) · [AI Organizations and Media](#ai-organizations-and-media) · [AI Powered Film and Media](#ai-powered-film-and-media) · [AI Holodeck and Virtual Worlds](#ai-holodeck-and-virtual-worlds) · [AI Artists and Creators](#ai-artists-and-creators) · [AI in Healthcare and Science](#ai-in-healthcare-and-science) · [AI Generated Music and Audio](#ai-generated-music-and-audio) · [AI Consulting and Expertise](#ai-consulting-and-expertise) · [AI Professionals and Community](#ai-professionals-and-community) · [AI Policy and Ethical Considerations](#ai-policy-and-ethical-considerations) · [AI in Real Estate and Property Tech](#ai-in-real-estate-and-property-tech) · [AI and Robotics Applications](#ai-and-robotics-applications) · [AI Driven Vehicles and Transportation](#ai-driven-vehicles-and-transportation) · [AI for Content Creation and Marketing](#ai-for-content-creation-and-marketing) · [AR VR Companies and Development](#ar-vr-companies-and-development) · [AR VR Professionals and Community](#ar-vr-professionals-and-community) · [Climate and Weather Technology](#climate-and-weather-technology) · [Computer Vision and AI Applications](#computer-vision-and-ai-applications) · [Crypto and Web3](#crypto-and-web3) · [Decentralized AI](#decentralized-ai) · [The Exponential Future](#the-exponential-future) · [AI Education](#ai-education) · [AI in Enterprise Applications](#ai-in-enterprise-applications) · [Interesting Finds](#interesting-finds) · [Investors and Venture Capital](#investors-and-venture-capital) · [Cybersecurity and Tech](#cybersecurity-and-tech) · [Neuroscience and AI](#neuroscience-and-ai) · [PR and Communications](#pr-and-communications) · [Quantum Computing](#quantum-computing) · [Spatial Computing](#spatial-computing) · [Tech Companies and News](#tech-companies-and-news) · [Tech Journalists and VIPs](#tech-journalists-and-vips) · [World News and Updates](#world-news-and-updates)</sub>

### AI Developer Tools

<sub>324 digests · [latest: #327](https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-327.md) · [read on the blog](https://blogs.drix10.com/categories/ai-developer-tools)</sub>

*   Nanbeige 4.3-3B scores 15 on AAII, new Pareto point
*   Nano Banana 3 launch – free 100 images, plans, API live
*   Oxylabs Web API added to Dify AI Marketplace

### AI Leaders and Thinkers

<sub>317 digests · [latest: #317](https://github.com/Drix10/ai-resources/blob/main/AI%20Leaders%20and%20Thinkers/resources-317.md) · [read on the blog](https://blogs.drix10.com/categories/ai-leaders-and-thinkers)</sub>

*   Quark 1M model released with 1,048,576-token context
*   Claude dwarf planet candidate discovered in public telescope data
*   AutoCAD Counter-Strike 1.6 plugin 24MB enables Dust 2 bots

### AI Companies and Ventures

<sub>315 digests · [latest: #315](https://github.com/Drix10/ai-resources/blob/main/AI%20Companies%20and%20Ventures/resources-315.md) · [read on the blog](https://blogs.drix10.com/categories/ai-companies-and-ventures)</sub>

*   Nano Banana 3 live on ImagineArt, editable images
*   LightOn two new on-premise connectors for files and email
*   Nano Banana 3 adds editable layers and transparent PNGs

### CS Academics

<sub>328 digests · [latest: #328](https://github.com/Drix10/ai-resources/blob/main/CS%20Academics/resources-328.md) · [read on the blog](https://blogs.drix10.com/categories/cs-academics)</sub>

*   Nano Banana 3 launch with transparent backgrounds and 8K upscaling
*   Nano Banana 3 launch with editable SVG layers
*   Nano Banana 3 launch with editable SVG layers

### Tech VIPs

<sub>319 digests · [latest: #319](https://github.com/Drix10/ai-resources/blob/main/Tech%20VIPs/resources-319.md) · [read on the blog](https://blogs.drix10.com/categories/tech-vips)</sub>

*   Gemini 4 Neon token usage and user growth
*   Colossus 2 – 1,246 MW IT power announced
*   Anthropic Claude models compute and cost estimate

### VC Firms

<sub>318 digests · [latest: #318](https://github.com/Drix10/ai-resources/blob/main/VC%20Firms/resources-318.md) · [read on the blog](https://blogs.drix10.com/categories/vc-firms)</sub>

*   What AI Math Is Like - integer multiplication algorithm
*   Oculis raises USD 50M for neurology and ophthalmology programs
*   Cyclops launch finds seven times more vulnerabilities

### Devs, Designers, DevRel

<sub>319 digests · [latest: #319](https://github.com/Drix10/ai-resources/blob/main/Devs%2C%20Designers%2C%20DevRel/resources-319.md) · [read on the blog](https://blogs.drix10.com/categories/devs-designers-devrel)</sub>

*   X algorithm update adds sexually suggestive filter
*   X AI algorithm update: filter toggled off overnight

### Tech Infrastructure

<sub>293 digests · [latest: #293](https://github.com/Drix10/ai-resources/blob/main/Tech%20Infrastructure/resources-293.md) · [read on the blog](https://blogs.drix10.com/categories/tech-infrastructure)</sub>

*   IonQ selected for ProQure and three DARPA programs
*   Data center wages >6% rise, 45% earnings calls mention data
*   Neoclouds emergence and Nebius $17.4B AI deal

### Founders and Entrepreneurs

<sub>282 digests · [latest: #282](https://github.com/Drix10/ai-resources/blob/main/Founders%20and%20Entrepreneurs/resources-282.md) · [read on the blog](https://blogs.drix10.com/categories/founders-and-entrepreneurs)</sub>

*   Supabase 17M developers using, growth since March
*   Goodwatch launch – 9 original series, 50,000+ families signed up
*   IRS whistleblower payout $310 million, 37% tax

### AI Organizations and Media

<sub>310 digests · [latest: #310](https://github.com/Drix10/ai-resources/blob/main/AI%20Organizations%20and%20Media/resources-310.md) · [read on the blog](https://blogs.drix10.com/categories/ai-organizations-and-media)</sub>

*   Universal Brain Model Base released with 0.1B params and 113k hours pretraining
*   UnderPar LLM agent cuts Lean proofs, 84.71% score
*   HyfixAI live tower inspection flight test with &lt;250g RTK drone

### AI Powered Film and Media

<sub>283 digests · [latest: #283](https://github.com/Drix10/ai-resources/blob/main/AI%20Powered%20Film%20and%20Media/resources-283.md) · [read on the blog](https://blogs.drix10.com/categories/ai-powered-film-and-media)</sub>

*   Anthropic internal capability index shows ~187 best model
*   MiniMax entry generates Christmas ad from product photo

### AI Holodeck and Virtual Worlds

<sub>298 digests · [latest: #298](https://github.com/Drix10/ai-resources/blob/main/AI%20Holodeck%20and%20Virtual%20Worlds/resources-298.md) · [read on the blog](https://blogs.drix10.com/categories/ai-holodeck-and-virtual-worlds)</sub>

*   HappyWan on Dzine launches 45-second video generation
*   CE.SDK v1.88 Release Notes – New Pen Tool and Variables Panel
*   HappyWanAI video model creates 40-second coffee ad from one prompt

### AI Artists and Creators

<sub>289 digests · [latest: #289](https://github.com/Drix10/ai-resources/blob/main/AI%20Artists%20and%20Creators/resources-289.md) · [read on the blog](https://blogs.drix10.com/categories/ai-artists-and-creators)</sub>

*   HappyWan on Topview offers 45-sec videos at 1/3 cost
*   HappyWan + Blender new default for short films

### AI in Healthcare and Science

<sub>301 digests · [latest: #301](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Healthcare%20and%20Science/resources-301.md) · [read on the blog](https://blogs.drix10.com/categories/ai-in-healthcare-and-science)</sub>

*   Palbociclib - PFS 44.3 vs 29.8 mo, HR 0.74
*   RadicalAI runs 2.7M-atom simulation on 64 GPUs
*   ASCENT-07 OS data – OS 31.0 vs 27.1 months, HR 0.88

### AI Generated Music and Audio

<sub>298 digests · [latest: #298](https://github.com/Drix10/ai-resources/blob/main/AI%20Generated%20Music%20and%20Audio/resources-298.md) · [read on the blog](https://blogs.drix10.com/categories/ai-generated-music-and-audio)</sub>

*   DAIS-2 launch adds semantic error rate and 127 new hours
*   HappyWan out but audio sync issues reported, Mirelo fixes music
*   Magenta RealTime 3 launches live accompaniment model

### AI Consulting and Expertise

<sub>288 digests · [latest: #288](https://github.com/Drix10/ai-resources/blob/main/AI%20Consulting%20and%20Expertise/resources-288.md) · [read on the blog](https://blogs.drix10.com/categories/ai-consulting-and-expertise)</sub>

*   HappyWan AI New Video Model – features and capabilities
*   Dreamina adds HappyWan, cuts cost 33% vs Seedance 2.5, $0.015/s price
*   HappyWan ends Seedance dominance, 45s gen, 20k chars

### AI Professionals and Community

<sub>291 digests · [latest: #291](https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-291.md) · [read on the blog](https://blogs.drix10.com/categories/ai-professionals-and-community)</sub>

*   DreamLite2 – Efficient on-device image generation
*   FormalGen AI builds 60,000 verified law chains from 32 mechanisms
*   Microduck robots combined into 4-legged dog prototype

### AI Policy and Ethical Considerations

<sub>278 digests · [latest: #278](https://github.com/Drix10/ai-resources/blob/main/AI%20Policy%20and%20Ethical%20Considerations/resources-278.md) · [read on the blog](https://blogs.drix10.com/categories/ai-policy-and-ethical-considerations)</sub>

*   Ask.gov.ng platform launched as part of Nigerian Design System
*   Megaspeed indictment links firm to chip diversion
*   Elizabeth Warren AI, Nvidia, US-China talk moderation

### AI in Real Estate and Property Tech

<sub>279 digests · [latest: #279](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Real%20Estate%20and%20Property%20Tech/resources-279.md) · [read on the blog](https://blogs.drix10.com/categories/ai-in-real-estate-and-property-tech)</sub>

*   Pixel32 Bilingual Reflow – 32×32 transparent pixel art generation with 60.15MB INT8 ONNX
*   Nano Banana 3 enables Gemini demo in 30–40 minutes creation time
*   Papercraft Pattern Maker – beta release for browser-based 3D model unfolding

### AI and Robotics Applications

<sub>296 digests · [latest: #296](https://github.com/Drix10/ai-resources/blob/main/AI%20and%20Robotics%20Applications/resources-296.md) · [read on the blog](https://blogs.drix10.com/categories/ai-and-robotics-applications)</sub>

*   DexWAM learns hands from 50k video, 80% success
*   UMA_Robots humanoid hand lifts 20kg with 23 DoF
*   Hand lifts 20 kg with 23 DoF – first iteration

### AI Driven Vehicles and Transportation

<sub>292 digests · [latest: #292](https://github.com/Drix10/ai-resources/blob/main/AI%20Driven%20Vehicles%20and%20Transportation/resources-292.md) · [read on the blog](https://blogs.drix10.com/categories/ai-driven-vehicles-and-transportation)</sub>

*   SolarMini4.5 matches Qwen4-35B AAII score
*   WeRide GENESIS 2.0 adds 500% scenario coverage boost
*   Waymo expansion adds 241 sq mi across five cities

### AI for Content Creation and Marketing

<sub>288 digests · [latest: #288](https://github.com/Drix10/ai-resources/blob/main/AI%20for%20Content%20Creation%20and%20Marketing/resources-288.md) · [read on the blog](https://blogs.drix10.com/categories/ai-for-content-creation-and-marketing)</sub>

*   Claude Grok custom agents in Notion workspace integration
*   Gemini 4 Neon builds Cyber Steel 2D browser game
*   Notion Custom Blocks contest launch with January prize

### AR VR Companies and Development

<sub>284 digests · [latest: #284](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Companies%20and%20Development/resources-284.md) · [read on the blog](https://blogs.drix10.com/categories/ar-vr-companies-and-development)</sub>

*   FlatOut 4: Total Insanity VR releases Tuesday December 15
*   dotmail adds email address for your dot on Pro
*   Atlas model – open-source weights planned for early 2027

### AR VR Professionals and Community

<sub>282 digests · [latest: #282](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Professionals%20and%20Community/resources-282.md) · [read on the blog](https://blogs.drix10.com/categories/ar-vr-professionals-and-community)</sub>

*   Meshy 7.5 live on fal – high-poly, 8K textures
*   NanoBanana 3 API, tripoai v3 API, ElevenLabs API updates
*   Free Blender payphone 3D model released

### Climate and Weather Technology

<sub>277 digests · [latest: #277](https://github.com/Drix10/ai-resources/blob/main/Climate%20and%20Weather%20Technology/resources-277.md) · [read on the blog](https://blogs.drix10.com/categories/climate-and-weather-technology)</sub>

*   St. Johns flood gauges and Florida record November rain
*   Global warming rates 2020-2070s – projected temps
*   Kaani and Bertrand tropical cyclones location and impact

### Computer Vision and AI Applications

<sub>285 digests · [latest: #285](https://github.com/Drix10/ai-resources/blob/main/Computer%20Vision%20and%20AI%20Applications/resources-285.md) · [read on the blog](https://blogs.drix10.com/categories/computer-vision-and-ai-applications)</sub>

*   Argus agent learns driving in simulation with 2.2h data
*   glibc 2.2–2.44 OUTPUT_CHARSET AT_SECURE flaw CVE-2026-136270
*   What Do Learned 3D Models Add to Localization from Posed References?

### Crypto and Web3

<sub>275 digests · [latest: #275](https://github.com/Drix10/ai-resources/blob/main/Crypto%20and%20Web3/resources-275.md) · [read on the blog](https://blogs.drix10.com/categories/crypto-and-web3)</sub>

*   Uniswap tokenized stock trading volume share 33% YTD
*   Bitcoin quantum risk and the post-quantum upgrade path
*   Bee v2.8.4 moves to Monday, December 14 release

### Decentralized AI

<sub>277 digests · [latest: #277](https://github.com/Drix10/ai-resources/blob/main/Decentralized%20AI/resources-277.md) · [read on the blog](https://blogs.drix10.com/categories/decentralized-ai)</sub>

*   BOT-16 investment returned 1,077,000 USDC DAO treasury
*   Archer Aviation cuts 20% workforce after Boeing unit acquisition
*   Claude adds safeguards for Fable 5.2, Opus 5.5, Mythos 5.2

### The Exponential Future

<sub>276 digests · [latest: #276](https://github.com/Drix10/ai-resources/blob/main/The%20Exponential%20Future/resources-276.md) · [read on the blog](https://blogs.drix10.com/categories/the-exponential-future)</sub>

*   Claude Opus 5.5 overrides business instructions 42.8%
*   Real Vision free connector adds research to AI platforms
*   Google DeepMind audits maths papers, releases 42 Lean 4 repos

### AI Education

<sub>292 digests · [latest: #292](https://github.com/Drix10/ai-resources/blob/main/AI%20Education/resources-292.md) · [read on the blog](https://blogs.drix10.com/categories/ai-education)</sub>

*   AnswerThis Templates launch cuts formatting to 9 minutes for 23,186 journals
*   MedGemma 2 26B params, 4B active, open-weight release
*   Perplexity Teammates work across security stack, read tools

### AI in Enterprise Applications

<sub>282 digests · [latest: #282](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Enterprise%20Applications/resources-282.md) · [read on the blog](https://blogs.drix10.com/categories/ai-in-enterprise-applications)</sub>

*   AI Website Builder – Build a full site in under 25 seconds
*   Lamp payments using OpenGotchi services announced
*   Superlist latest version adds new theme on all platforms

### Interesting Finds

<sub>267 digests · [latest: #267](https://github.com/Drix10/ai-resources/blob/main/Interesting%20Finds/resources-267.md) · [read on the blog](https://blogs.drix10.com/categories/interesting-finds)</sub>

*   Syndicate seeks space, defense tech and AI startups, 4,000 members
*   TSMC manufacturing jobs are…good - $22.6 billion plant proposal in Brazos County

### Investors and Venture Capital

<sub>272 digests · [latest: #272](https://github.com/Drix10/ai-resources/blob/main/Investors%20and%20Venture%20Capital/resources-272.md) · [read on the blog](https://blogs.drix10.com/categories/investors-and-venture-capital)</sub>

*   EPR2 reactors cost $8,400/kW; Macron adds eight for 23.4 GW
*   Rootly 2026 recap: incidents up 31.6% and pages up 83%
*   European industrial AI alliance takes shape – eight giants join

### Cybersecurity and Tech

<sub>254 digests · [latest: #254](https://github.com/Drix10/ai-resources/blob/main/Cybersecurity%20and%20Tech/resources-254.md) · [read on the blog](https://blogs.drix10.com/categories/cybersecurity-and-tech)</sub>

*   Qwen3.8-27B hits 86.52% on Terminal-Bench 2.1
*   VMProtect unpacker now supports 3.12, rewritten in Rust
*   GLM 5.3 Flash runs on ONE DGX Spark with 512k context

### Neuroscience and AI

<sub>262 digests · [latest: #262](https://github.com/Drix10/ai-resources/blob/main/Neuroscience%20and%20AI/resources-262.md) · [read on the blog](https://blogs.drix10.com/categories/neuroscience-and-ai)</sub>

*   Frontiers Research Integrity – poster at STM Innovation
*   Fiber robot ultrasound control for minimally invasive work
*   OnabotulinumtoxinA SphenopalatineGanglion no reduction

### PR and Communications

<sub>259 digests · [latest: #259](https://github.com/Drix10/ai-resources/blob/main/PR%20and%20Communications/resources-259.md) · [read on the blog](https://blogs.drix10.com/categories/pr-and-communications)</sub>

*   Tidal Is Building a Safe Haven From AI Music Slop removes 29 million AI tracks
*   AI writes 42% of LinkedIn posts, per World Affairs 280
*   Cyber Monday AI Visits Converted 72% Better Than Other Traffic

### Quantum Computing

<sub>260 digests · [latest: #260](https://github.com/Drix10/ai-resources/blob/main/Quantum%20Computing/resources-260.md) · [read on the blog](https://blogs.drix10.com/categories/quantum-computing)</sub>

*   IonQ joins Wells Fargo Technology, Media and Telecommunications Summit
*   Particle Physicists Detect ‘Magic’ at the Large Hadron Collider
*   IBM Research website showcases quantum, AI, semiconductors

### Spatial Computing

<sub>259 digests · [latest: #259](https://github.com/Drix10/ai-resources/blob/main/Spatial%20Computing/resources-259.md) · [read on the blog](https://blogs.drix10.com/categories/spatial-computing)</sub>

*   Duo-Gram app release free later this week
*   xq tool solves concurrent xcodebuild resource conflicts
*   Xcode 27.3 RC adds foundation-models-specialist skill

### Tech Companies and News

<sub>253 digests · [latest: #253](https://github.com/Drix10/ai-resources/blob/main/Tech%20Companies%20and%20News/resources-253.md) · [read on the blog](https://blogs.drix10.com/categories/tech-companies-and-news)</sub>

*   The Venture Barbell is a Founder Preference
*   China energy capacity 3,900 GW vs US 1,300 GW, growth 16.1% vs 4.6%
*   a16z growth engineering fellowship new cohort 65 fellows

### Tech Journalists and VIPs

<sub>256 digests · [latest: #256](https://github.com/Drix10/ai-resources/blob/main/Tech%20Journalists%20and%20VIPs/resources-256.md) · [read on the blog](https://blogs.drix10.com/categories/tech-journalists-and-vips)</sub>

*   Inflection Space Systems builds 10,000 satellites in 5 years
*   Ollama runs AI models on laptops; 10M devs, 16 staff
*   Concourse AI launch new finance agents with 1,000 agents in production

### World News and Updates

<sub>249 digests · [latest: #249](https://github.com/Drix10/ai-resources/blob/main/World%20News%20and%20Updates/resources-249.md) · [read on the blog](https://blogs.drix10.com/categories/world-news-and-updates)</sub>

*   California jury awards In-N-Out disability case $21.1M
*   Iranian actors carried out July cyber attack

---

<div align="center">

[Star the repo](https://github.com/Drix10/ai-resources) to keep it handy and help others find it, or [suggest a source](https://github.com/Drix10/ai-resources/issues/new/choose).

[Read on the blog](https://blogs.drix10.com) · [RSS feed](https://blogs.drix10.com/rss.xml) · [Use it from your AI agent](https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md)

<sub>Summaries © Drishtant Ghosh, licensed [CC BY 4.0](LICENSE). Every digest links to its original post where one exists; the posts and linked pages belong to their authors.</sub>

</div>
