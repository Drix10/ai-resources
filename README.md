<div align="center">

<a href="https://blogs.drix10.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hero-dark.png">
    <img src=".github/readme/hero-light.png" alt="AI Resources: what shipped in AI, who raised and what the numbers were. Every new briefing checked against the post it came from. Shown beside two of the newest briefings, each marked checked with its source." width="100%">
  </picture>
</a>

<a href="https://github.com/Drix10/ai-resources/stargazers"><img src="https://img.shields.io/github/stars/Drix10/ai-resources?style=flat-square&color=1736f5&label=stars" alt="GitHub stars"></a>
<a href="https://github.com/Drix10/ai-resources/commits/main"><img src="https://img.shields.io/github/last-commit/Drix10/ai-resources?style=flat-square&color=0f7a4d&label=updated" alt="Last updated"></a>
<a href="https://www.npmjs.com/package/ai-resources-mcp"><img src="https://img.shields.io/npm/v/ai-resources-mcp?style=flat-square&color=1736f5&label=mcp%20server" alt="MCP server on npm"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-CC%20BY%204.0-0f1b2d?style=flat-square" alt="License: CC BY 4.0"></a>

**[Read it](https://blogs.drix10.com)** · **[Add it to your agent](#use-it-from-your-agent)** · **[Browse 41 categories](#-resource-categories)** · **[How it works](#how-it-works)**

</div>

<br>

An open archive of AI news. A pipeline reads hand-picked X lists for 41 categories every day, writes one short briefing per strong post and rejects any briefing whose numbers, versions or names are not in the source. 100,000+ dated briefings since November 2024, in plain Markdown, under CC BY 4.0.

```bash
# Give your agent the archive (Claude Code; every other client is in USE-WITH-AI.md)
claude mcp add ai-resources -- npx -y ai-resources-mcp

# Or take all of it, for RAG, evals or an offline index
git clone --depth 1 https://github.com/Drix10/ai-resources
```

Or just read it on **[blogs.drix10.com](https://blogs.drix10.com)**, with search, topic pages and an [RSS feed](https://blogs.drix10.com/rss.xml).
To subscribe to a single topic, append `/feed.xml` to its category page, for example
[AI Education RSS](https://blogs.drix10.com/categories/ai-education/feed.xml).

## What a briefing looks like

<a href="AI%20Developer%20Tools/resources-327.md">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/briefing-dark.png">
    <img src=".github/readme/briefing-light.png" alt="Anatomy of a real briefing: the headline carries the number, two or three sentences of facts, the key figures pulled out, and a link to the original post. A fact gate sends back any draft with a number, unit, version or name missing from the source." width="100%">
  </picture>
</a>

<sub>A real briefing from [AI Developer Tools #327](AI%20Developer%20Tools/resources-327.md). Each digest file holds 5 to 12 of these.</sub>

## Use it from your agent

<a href="USE-WITH-AI.md">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/agent-dark.png">
    <img src=".github/readme/agent-light.png" alt="An agent with the ai-resources MCP server answers what shipped with Nano Banana 3 this week: one search_briefings call, three dated results, and an answer that cites two blog articles." width="100%">
  </picture>
</a>

<sub>Real `search_briefings` output from 9 December 2026. No key, no account.</sub>

| MCP tool | What it does |
| --- | --- |
| `search_briefings(query, category?, limit?, since?, until?, source?, page?)` | Keyword search, newest first. All words must match. `since` and `until` are `YYYY-MM-DD` bounds; `source` keeps briefings citing an X post from that handle (case-insensitive, `@` optional). `page` (1-1000) reads further pages; the result says `More:` when there are more. |
| `latest(category?, limit?, until?, source?, page?)` | The newest briefings, overall or for one category, optionally bounded by `until` or a cited X `source` handle. `page` (1-1000) reads further pages. |
| `latest_by_company(company, days?, limit?, page?)` | The newest briefings that mention one company, lab or product, within the last `days` (1-365, default 30). Use `page` (1-1000, default 1) to read more results for the same time window. |
| `get_briefing(id)` | One briefing in full, with every source link |
| `list_categories()` | Every category with its count |
| `topic(name)` | Full Markdown topic page gathering briefings by company or theme (slug or name, e.g. `openai`, `MCP`, `open-weight-models`), with source links. |
| `timeline(month?)` | Full release timeline of model and product launches with briefing links, or one month (`YYYY-MM` or `December 2026`). |
| `trending(category?, limit?)` | The names rising this week, with their sources |
| `weekly(weeks?)` | The last `weeks` (1-12, default 4) weeks of AI signals, newest first: story counts, rising names with expected baselines, and most covered names, from `signals/history.json`. |

Every result ends with its source link and `Data: github.com/Drix10/ai-resources (CC BY 4.0)`, so answers stay citable. Cursor, VS Code, Windsurf and Claude Desktop setup, the [Agent Skill](skills/ai-news/SKILL.md), the JSON API, llms.txt and RSS are all in **[USE-WITH-AI.md](USE-WITH-AI.md)**.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/pipeline-dark.png">
  <img src=".github/readme/pipeline-light.png" alt="The pipeline: read hand-picked X lists for 41 categories, write one briefing per strong post, check it against the fact gates, then commit it here by pull request. Read it on the blog, through the MCP server, Agent Skill, JSON API, llms.txt, RSS or as a Hugging Face dataset." width="100%">
</picture>

Nobody types these. The [pipeline](pipeline) and the [blog](blog) both live in this repository under MIT, so you can run your own copy on your own lists. Daily [signals](https://blogs.drix10.com/signals) ([`SIGNALS.md`](SIGNALS.md)) count which names are covered well above their usual level, from the briefings alone.

**Known limits.** Briefings are machine-written from public posts and can still be wrong, so check the linked source before you rely on a number. Older briefings (2024 to mid-2026) predate source links. Coverage follows the hand-picked lists, blind spots included. [COMPARISONS.md](COMPARISONS.md) says when an awesome list or a newsletter fits better.

## Contribute

People pick the sources and fix what the pipeline gets wrong: [suggest a source](https://github.com/Drix10/ai-resources/issues/new?template=suggest-source.yml), [report a wrong fact](https://github.com/Drix10/ai-resources/issues/new?template=wrong-fact.yml), take a [good first issue](https://github.com/Drix10/ai-resources/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or start a [discussion](https://github.com/Drix10/ai-resources/discussions). [CONTRIBUTING.md](CONTRIBUTING.md) says what not to edit by hand. Citing the archive in research? Use [CITATION.cff](CITATION.cff).

<a href="https://star-history.com/#Drix10/ai-resources&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Drix10/ai-resources&type=Date&theme=dark">
    <img src="https://api.star-history.com/svg?repos=Drix10/ai-resources&type=Date" alt="Star history of Drix10/ai-resources" width="560">
  </picture>
</a>

<!-- drix10-footer -->
---

<div align="center">

**Built by [Drishtant Ghosh (Drix10)](https://drix10.com)** · AI systems engineer and 1x acquired founder, Bengaluru

[Portfolio](https://drix10.com) · [LinkedIn](https://www.linkedin.com/in/drix10) · [X](https://x.com/DrishtantGhosh) · [Blog](https://blogs.drix10.com) · [All projects](https://github.com/Drix10)

<sub>More from Drix10: [Agent Flow](https://github.com/Drix10/agent-flow) (guardrails for AI coding agents) · [MiroHedge](https://github.com/Drix10/hypothesis-arena) (AI-assisted systematic fund) · [Guardian](https://github.com/Drix10/guardian-gpt) (UPI scam interceptor) · [Sentinel](https://github.com/Drix10/sentinal) (AI security CLI) · [Keystroke-LLM](https://github.com/Drix10/keystroke-llm) (NumPy transformer on a keyboard)</sub>

</div>

---

## 📚 Resource Categories

**12,011 digests in 41 categories.** Each row links the folder, then its newest briefing.

| Category | Digests | Newest briefing |
| --- | ---: | --- |
| [AI Developer Tools](AI%20Developer%20Tools/) | 333 | [Loyal Puli 30B release – 6.9GB ternary model, 8× smaller](https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-336.md) · [blog](https://blogs.drix10.com/categories/ai-developer-tools) |
| [AI Leaders and Thinkers](AI%20Leaders%20and%20Thinkers/) | 324 | [Anthropic internal agents got root access, 861 test attacks run](https://github.com/Drix10/ai-resources/blob/main/AI%20Leaders%20and%20Thinkers/resources-324.md) · [blog](https://blogs.drix10.com/categories/ai-leaders-and-thinkers) |
| [AI Companies and Ventures](AI%20Companies%20and%20Ventures/) | 323 | [Git 2.98 speeds up pushes and shared object performance](https://github.com/Drix10/ai-resources/blob/main/AI%20Companies%20and%20Ventures/resources-323.md) · [blog](https://blogs.drix10.com/categories/ai-companies-and-ventures) |
| [CS Academics](CS%20Academics/) | 333 | [GPT-6.2 Cyber scores 64.8% on GDPx Cybersecurity](https://github.com/Drix10/ai-resources/blob/main/CS%20Academics/resources-333.md) · [blog](https://blogs.drix10.com/categories/cs-academics) |
| [Tech VIPs](Tech%20VIPs/) | 324 | [Tesla Model Y best-selling car in Europe November 2026, 26,129 registrations](https://github.com/Drix10/ai-resources/blob/main/Tech%20VIPs/resources-324.md) · [blog](https://blogs.drix10.com/categories/tech-vips) |
| [VC Firms](VC%20Firms/) | 326 | [Binance pre-tax profit $3B in 2025, double Coinbase](https://github.com/Drix10/ai-resources/blob/main/VC%20Firms/resources-326.md) · [blog](https://blogs.drix10.com/categories/vc-firms) |
| [Devs, Designers, DevRel](Devs,%20Designers,%20DevRel/) | 326 | [X AI Algorithm Update - 243 files, 48.5K new lines, no points changed](https://github.com/Drix10/ai-resources/blob/main/Devs%2C%20Designers%2C%20DevRel/resources-326.md) · [blog](https://blogs.drix10.com/categories/devs-designers-devrel) |
| [Tech Infrastructure](Tech%20Infrastructure/) | 301 | [blood makes science go faster - 576k proteins in 0.19s](https://github.com/Drix10/ai-resources/blob/main/Tech%20Infrastructure/resources-301.md) · [blog](https://blogs.drix10.com/categories/tech-infrastructure) |
| [Founders and Entrepreneurs](Founders%20and%20Entrepreneurs/) | 288 | [Daikin India hub plans export to 100+ countries](https://github.com/Drix10/ai-resources/blob/main/Founders%20and%20Entrepreneurs/resources-288.md) · [blog](https://blogs.drix10.com/categories/founders-and-entrepreneurs) |
| [AI Organizations and Media](AI%20Organizations%20and%20Media/) | 319 | [3FS distributed file system adds KVCache client](https://github.com/Drix10/ai-resources/blob/main/AI%20Organizations%20and%20Media/resources-319.md) · [blog](https://blogs.drix10.com/categories/ai-organizations-and-media) |
| [AI Powered Film and Media](AI%20Powered%20Film%20and%20Media/) | 287 | [DeFormer – source separation model releases 12-stem stereo separator](https://github.com/Drix10/ai-resources/blob/main/AI%20Powered%20Film%20and%20Media/resources-287.md) · [blog](https://blogs.drix10.com/categories/ai-powered-film-and-media) |
| [AI Holodeck and Virtual Worlds](AI%20Holodeck%20and%20Virtual%20Worlds/) | 307 | [Ideogram 4.6 Layerize ranks #1 for layerization Rapidata](https://github.com/Drix10/ai-resources/blob/main/AI%20Holodeck%20and%20Virtual%20Worlds/resources-307.md) · [blog](https://blogs.drix10.com/categories/ai-holodeck-and-virtual-worlds) |
| [AI Artists and Creators](AI%20Artists%20and%20Creators/) | 293 | [Version 3.0 video generation cost and output](https://github.com/Drix10/ai-resources/blob/main/AI%20Artists%20and%20Creators/resources-293.md) · [blog](https://blogs.drix10.com/categories/ai-artists-and-creators) |
| [AI in Healthcare and Science](AI%20in%20Healthcare%20and%20Science/) | 309 | [ScienceIDE sandbox offline: 19 scripts override network](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Healthcare%20and%20Science/resources-309.md) · [blog](https://blogs.drix10.com/categories/ai-in-healthcare-and-science) |
| [AI Generated Music and Audio](AI%20Generated%20Music%20and%20Audio/) | 306 | [Kimi K3.2 Flash release with 1M context window](https://github.com/Drix10/ai-resources/blob/main/AI%20Generated%20Music%20and%20Audio/resources-306.md) · [blog](https://blogs.drix10.com/categories/ai-generated-music-and-audio) |
| [AI Consulting and Expertise](AI%20Consulting%20and%20Expertise/) | 295 | [Internal AI ops tool built in 10 days for $31](https://github.com/Drix10/ai-resources/blob/main/AI%20Consulting%20and%20Expertise/resources-295.md) · [blog](https://blogs.drix10.com/categories/ai-consulting-and-expertise) |
| [AI Professionals and Community](AI%20Professionals%20and%20Community/) | 296 | [How AI is changing AI research – median spend on AI agents up ~100×](https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-296.md) · [blog](https://blogs.drix10.com/categories/ai-professionals-and-community) |
| [AI Policy and Ethical Considerations](AI%20Policy%20and%20Ethical%20Considerations/) | 283 | [METR alignment assessment of Anthropic models released – control report bleaker](https://github.com/Drix10/ai-resources/blob/main/AI%20Policy%20and%20Ethical%20Considerations/resources-283.md) · [blog](https://blogs.drix10.com/categories/ai-policy-and-ethical-considerations) |
| [AI in Real Estate and Property Tech](AI%20in%20Real%20Estate%20and%20Property%20Tech/) | 288 | [Eye2Laser launches 3D gaze-to-laser HUD with AI agent](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Real%20Estate%20and%20Property%20Tech/resources-288.md) · [blog](https://blogs.drix10.com/categories/ai-in-real-estate-and-property-tech) |
| [AI and Robotics Applications](AI%20and%20Robotics%20Applications/) | 304 | [Astra 6.3 humanoid knee actuator specs 140 Nm peak](https://github.com/Drix10/ai-resources/blob/main/AI%20and%20Robotics%20Applications/resources-304.md) · [blog](https://blogs.drix10.com/categories/ai-and-robotics-applications) |
| [AI Driven Vehicles and Transportation](AI%20Driven%20Vehicles%20and%20Transportation/) | 299 | [Claude Opus 5.6 tax accuracy 86% up from 70%](https://github.com/Drix10/ai-resources/blob/main/AI%20Driven%20Vehicles%20and%20Transportation/resources-299.md) · [blog](https://blogs.drix10.com/categories/ai-driven-vehicles-and-transportation) |
| [AI for Content Creation and Marketing](AI%20for%20Content%20Creation%20and%20Marketing/) | 297 | [Optimist zero-shot robot model released, 70% success](https://github.com/Drix10/ai-resources/blob/main/AI%20for%20Content%20Creation%20and%20Marketing/resources-297.md) · [blog](https://blogs.drix10.com/categories/ai-for-content-creation-and-marketing) |
| [AR VR Companies and Development](AR%20VR%20Companies%20and%20Development/) | 293 | [BVHMesh: Face-First Mesh Generation on a Bounding Volume Hierarchy released](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Companies%20and%20Development/resources-293.md) · [blog](https://blogs.drix10.com/categories/ar-vr-companies-and-development) |
| [AR VR Professionals and Community](AR%20VR%20Professionals%20and%20Community/) | 286 | [Kimi K3.2 beats DeepSeek V4.1 on 29 of 33 benchmarks](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Professionals%20and%20Community/resources-286.md) · [blog](https://blogs.drix10.com/categories/ar-vr-professionals-and-community) |
| [Climate and Weather Technology](Climate%20and%20Weather%20Technology/) | 284 | [Storm Prediction Center Day 2 Outlook marginal risk](https://github.com/Drix10/ai-resources/blob/main/Climate%20and%20Weather%20Technology/resources-284.md) · [blog](https://blogs.drix10.com/categories/climate-and-weather-technology) |
| [Computer Vision and AI Applications](Computer%20Vision%20and%20AI%20Applications/) | 291 | [lidar-rs launches pure-Rust topographic tool, 58× faster](https://github.com/Drix10/ai-resources/blob/main/Computer%20Vision%20and%20AI%20Applications/resources-291.md) · [blog](https://blogs.drix10.com/categories/computer-vision-and-ai-applications) |
| [Crypto and Web3](Crypto%20and%20Web3/) | 281 | [Coinbase says cracking one Bitcoin key needs AWS 35 years](https://github.com/Drix10/ai-resources/blob/main/Crypto%20and%20Web3/resources-281.md) · [blog](https://blogs.drix10.com/categories/crypto-and-web3) |
| [Decentralized AI](Decentralized%20AI/) | 286 | [XRP DeFi Earn minting milestones on Uphold](https://github.com/Drix10/ai-resources/blob/main/Decentralized%20AI/resources-286.md) · [blog](https://blogs.drix10.com/categories/decentralized-ai) |
| [The Exponential Future](The%20Exponential%20Future/) | 284 | [Claude Fable 5 match timeline, laptop model mid-2027](https://github.com/Drix10/ai-resources/blob/main/The%20Exponential%20Future/resources-284.md) · [blog](https://blogs.drix10.com/categories/the-exponential-future) |
| [AI Education](AI%20Education/) | 301 | [Mutually orthogonal Latin squares: improved lower bounds at 42 orders – 334 → 14 MOLS](https://github.com/Drix10/ai-resources/blob/main/AI%20Education/resources-301.md) · [blog](https://blogs.drix10.com/categories/ai-education) |
| [AI in Enterprise Applications](AI%20in%20Enterprise%20Applications/) | 290 | [ServiceNow OT platform launch improves resource utilization by >50%](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Enterprise%20Applications/resources-290.md) · [blog](https://blogs.drix10.com/categories/ai-in-enterprise-applications) |
| [Interesting Finds](Interesting%20Finds/) | 270 | [Dirtyness Racing NES game coded with GPT-6.3 Astra, 2MB ROM](https://github.com/Drix10/ai-resources/blob/main/Interesting%20Finds/resources-270.md) · [blog](https://blogs.drix10.com/categories/interesting-finds) |
| [Investors and Venture Capital](Investors%20and%20Venture%20Capital/) | 280 | [How Trump’s Crypto Company $366M to Him and His Sons](https://github.com/Drix10/ai-resources/blob/main/Investors%20and%20Venture%20Capital/resources-280.md) · [blog](https://blogs.drix10.com/categories/investors-and-venture-capital) |
| [Cybersecurity and Tech](Cybersecurity%20and%20Tech/) | 262 | [Man pleads guilty to laundering crypto from $190 million heist](https://github.com/Drix10/ai-resources/blob/main/Cybersecurity%20and%20Tech/resources-262.md) · [blog](https://blogs.drix10.com/categories/cybersecurity-and-tech) |
| [Neuroscience and AI](Neuroscience%20and%20AI/) | 270 | [Soft robotic fish with stiff-core hydrogel body and tail](https://github.com/Drix10/ai-resources/blob/main/Neuroscience%20and%20AI/resources-270.md) · [blog](https://blogs.drix10.com/categories/neuroscience-and-ai) |
| [PR and Communications](PR%20and%20Communications/) | 268 | [Friend AI pendant adds browsing shopping premium pricing](https://github.com/Drix10/ai-resources/blob/main/PR%20and%20Communications/resources-268.md) · [blog](https://blogs.drix10.com/categories/pr-and-communications) |
| [Quantum Computing](Quantum%20Computing/) | 267 | [Claude Fable 5-level runs on laptop by mid-2027](https://github.com/Drix10/ai-resources/blob/main/Quantum%20Computing/resources-267.md) · [blog](https://blogs.drix10.com/categories/quantum-computing) |
| [Spatial Computing](Spatial%20Computing/) | 264 | [Learn AR with SPECS Round 3 live – $2,500 prizes due Jan 25](https://github.com/Drix10/ai-resources/blob/main/Spatial%20Computing/resources-264.md) · [blog](https://blogs.drix10.com/categories/spatial-computing) |
| [Tech Companies and News](Tech%20Companies%20and%20News/) | 260 | [Grok Bot limit increase doubled weekly limits through Jan 4](https://github.com/Drix10/ai-resources/blob/main/Tech%20Companies%20and%20News/resources-260.md) · [blog](https://blogs.drix10.com/categories/tech-companies-and-news) |
| [Tech Journalists and VIPs](Tech%20Journalists%20and%20VIPs/) | 258 | [Voyager model builds Blender rally car scene from description](https://github.com/Drix10/ai-resources/blob/main/Tech%20Journalists%20and%20VIPs/resources-258.md) · [blog](https://blogs.drix10.com/categories/tech-journalists-and-vips) |
| [World News and Updates](World%20News%20and%20Updates/) | 255 | [US stock market 76.3 trillion market cap leads world](https://github.com/Drix10/ai-resources/blob/main/World%20News%20and%20Updates/resources-255.md) · [blog](https://blogs.drix10.com/categories/world-news-and-updates) |

---

<div align="center">

[Star the repo](https://github.com/Drix10/ai-resources) to keep it handy and help others find it, or [suggest a source](https://github.com/Drix10/ai-resources/issues/new/choose).

[Read on the blog](https://blogs.drix10.com) · [RSS feed](https://blogs.drix10.com/rss.xml) · [Use it from your AI agent](https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md)

<sub>Summaries © Drishtant Ghosh, licensed [CC BY 4.0](LICENSE). Every digest links to its original post where one exists; the posts and linked pages belong to their authors.</sub>

</div>
