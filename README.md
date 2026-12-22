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

**11,973 digests in 41 categories.** Each row links the folder, then its newest briefing.

| Category | Digests | Newest briefing |
| --- | ---: | --- |
| [AI Developer Tools](AI%20Developer%20Tools/) | 332 | [GPT-6.3 Astra leads AA-InboxBench with 60.0% pass rate](https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-335.md) · [blog](https://blogs.drix10.com/categories/ai-developer-tools) |
| [AI Leaders and Thinkers](AI%20Leaders%20and%20Thinkers/) | 323 | [Cerebras Kimi K3.1 Pro 2,000 tok/s wafer pipeline](https://github.com/Drix10/ai-resources/blob/main/AI%20Leaders%20and%20Thinkers/resources-323.md) · [blog](https://blogs.drix10.com/categories/ai-leaders-and-thinkers) |
| [AI Companies and Ventures](AI%20Companies%20and%20Ventures/) | 322 | [2027 will force a rethink of freight buying diesel 80%](https://github.com/Drix10/ai-resources/blob/main/AI%20Companies%20and%20Ventures/resources-322.md) · [blog](https://blogs.drix10.com/categories/ai-companies-and-ventures) |
| [CS Academics](CS%20Academics/) | 332 | [Gemini, Genie, and Google Gemini models launched – new model releases](https://github.com/Drix10/ai-resources/blob/main/CS%20Academics/resources-332.md) · [blog](https://blogs.drix10.com/categories/cs-academics) |
| [Tech VIPs](Tech%20VIPs/) | 323 | [Starlink V3 payload adds 24 Terabits capacity](https://github.com/Drix10/ai-resources/blob/main/Tech%20VIPs/resources-323.md) · [blog](https://blogs.drix10.com/categories/tech-vips) |
| [VC Firms](VC%20Firms/) | 325 | [Solana post-quantum security target February 2027](https://github.com/Drix10/ai-resources/blob/main/VC%20Firms/resources-325.md) · [blog](https://blogs.drix10.com/categories/vc-firms) |
| [Devs, Designers, DevRel](Devs,%20Designers,%20DevRel/) | 325 | [Muse Glimmer 1.5 30B Metal speedup on Apple M6 Mac mini](https://github.com/Drix10/ai-resources/blob/main/Devs%2C%20Designers%2C%20DevRel/resources-325.md) · [blog](https://blogs.drix10.com/categories/devs-designers-devrel) |
| [Tech Infrastructure](Tech%20Infrastructure/) | 300 | [Chinese Cyber-Espionage Operation Targeted U.S. Journalists – detailed investigation](https://github.com/Drix10/ai-resources/blob/main/Tech%20Infrastructure/resources-300.md) · [blog](https://blogs.drix10.com/categories/tech-infrastructure) |
| [Founders and Entrepreneurs](Founders%20and%20Entrepreneurs/) | 287 | [Earendil raises funding round led by USV, adds Pi Durable and Pi Roam](https://github.com/Drix10/ai-resources/blob/main/Founders%20and%20Entrepreneurs/resources-287.md) · [blog](https://blogs.drix10.com/categories/founders-and-entrepreneurs) |
| [AI Organizations and Media](AI%20Organizations%20and%20Media/) | 318 | [Behavioral Rubrics achieve 93.52% on AppWorld](https://github.com/Drix10/ai-resources/blob/main/AI%20Organizations%20and%20Media/resources-318.md) · [blog](https://blogs.drix10.com/categories/ai-organizations-and-media) |
| [AI Powered Film and Media](AI%20Powered%20Film%20and%20Media/) | 286 | [MiniMax M4 lowest cost per task in SII top 10](https://github.com/Drix10/ai-resources/blob/main/AI%20Powered%20Film%20and%20Media/resources-286.md) · [blog](https://blogs.drix10.com/categories/ai-powered-film-and-media) |
| [AI Holodeck and Virtual Worlds](AI%20Holodeck%20and%20Virtual%20Worlds/) | 306 | [Open-source funding $52,200 into 14 projects](https://github.com/Drix10/ai-resources/blob/main/AI%20Holodeck%20and%20Virtual%20Worlds/resources-306.md) · [blog](https://blogs.drix10.com/categories/ai-holodeck-and-virtual-worlds) |
| [AI Artists and Creators](AI%20Artists%20and%20Creators/) | 293 | [Version 3.0 video generation cost and output](https://github.com/Drix10/ai-resources/blob/main/AI%20Artists%20and%20Creators/resources-293.md) · [blog](https://blogs.drix10.com/categories/ai-artists-and-creators) |
| [AI in Healthcare and Science](AI%20in%20Healthcare%20and%20Science/) | 308 | [BIOS drug discovery platform launches API, releases RFD4-Proteina and BioEmu2](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Healthcare%20and%20Science/resources-308.md) · [blog](https://blogs.drix10.com/categories/ai-in-healthcare-and-science) |
| [AI Generated Music and Audio](AI%20Generated%20Music%20and%20Audio/) | 305 | [Echoes: A semantically-aligned music deepfake detection dataset released](https://github.com/Drix10/ai-resources/blob/main/AI%20Generated%20Music%20and%20Audio/resources-305.md) · [blog](https://blogs.drix10.com/categories/ai-generated-music-and-audio) |
| [AI Consulting and Expertise](AI%20Consulting%20and%20Expertise/) | 294 | [AI agent for machinery distributor live, 7-week build](https://github.com/Drix10/ai-resources/blob/main/AI%20Consulting%20and%20Expertise/resources-294.md) · [blog](https://blogs.drix10.com/categories/ai-consulting-and-expertise) |
| [AI Professionals and Community](AI%20Professionals%20and%20Community/) | 295 | [MITNC-1.0 repositories rise to 3,725 on GitHub](https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-295.md) · [blog](https://blogs.drix10.com/categories/ai-professionals-and-community) |
| [AI Policy and Ethical Considerations](AI%20Policy%20and%20Ethical%20Considerations/) | 282 | [Claude Opus 5.6 and Claude Sonnet 5.6 released](https://github.com/Drix10/ai-resources/blob/main/AI%20Policy%20and%20Ethical%20Considerations/resources-282.md) · [blog](https://blogs.drix10.com/categories/ai-policy-and-ethical-considerations) |
| [AI in Real Estate and Property Tech](AI%20in%20Real%20Estate%20and%20Property%20Tech/) | 287 | [brickcad CAD for LEGO assemblies launches with AI feedback and LDraw output](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Real%20Estate%20and%20Property%20Tech/resources-287.md) · [blog](https://blogs.drix10.com/categories/ai-in-real-estate-and-property-tech) |
| [AI and Robotics Applications](AI%20and%20Robotics%20Applications/) | 303 | [PARLO6 6-axis robot arm with 0.1 mm repeatability](https://github.com/Drix10/ai-resources/blob/main/AI%20and%20Robotics%20Applications/resources-303.md) · [blog](https://blogs.drix10.com/categories/ai-and-robotics-applications) |
| [AI Driven Vehicles and Transportation](AI%20Driven%20Vehicles%20and%20Transportation/) | 298 | [Waymo provided 925,000 trips, fleet over 7,000 vehicles](https://github.com/Drix10/ai-resources/blob/main/AI%20Driven%20Vehicles%20and%20Transportation/resources-298.md) · [blog](https://blogs.drix10.com/categories/ai-driven-vehicles-and-transportation) |
| [AI for Content Creation and Marketing](AI%20for%20Content%20Creation%20and%20Marketing/) | 296 | [Claude Opus 5.6 and Sonnet 5.6 now on Perplexity, Opus 5.6 beats 5.5 by 67%](https://github.com/Drix10/ai-resources/blob/main/AI%20for%20Content%20Creation%20and%20Marketing/resources-296.md) · [blog](https://blogs.drix10.com/categories/ai-for-content-creation-and-marketing) |
| [AR VR Companies and Development](AR%20VR%20Companies%20and%20Development/) | 292 | [lepoly 10x uploads week after signup, 30x vs Sketchfab](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Companies%20and%20Development/resources-292.md) · [blog](https://blogs.drix10.com/categories/ar-vr-companies-and-development) |
| [AR VR Professionals and Community](AR%20VR%20Professionals%20and%20Community/) | 286 | [Kimi K3.2 beats DeepSeek V4.1 on 29 of 33 benchmarks](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Professionals%20and%20Community/resources-286.md) · [blog](https://blogs.drix10.com/categories/ar-vr-professionals-and-community) |
| [Climate and Weather Technology](Climate%20and%20Weather%20Technology/) | 283 | [Intercept $500m initiative and Frontier $915m expansion](https://github.com/Drix10/ai-resources/blob/main/Climate%20and%20Weather%20Technology/resources-283.md) · [blog](https://blogs.drix10.com/categories/climate-and-weather-technology) |
| [Computer Vision and AI Applications](Computer%20Vision%20and%20AI%20Applications/) | 290 | [LFM3-1.7B draft model release with edge speed benchmarks](https://github.com/Drix10/ai-resources/blob/main/Computer%20Vision%20and%20AI%20Applications/resources-290.md) · [blog](https://blogs.drix10.com/categories/computer-vision-and-ai-applications) |
| [Crypto and Web3](Crypto%20and%20Web3/) | 280 | [Coinbase quantum migration progress 92% resistant](https://github.com/Drix10/ai-resources/blob/main/Crypto%20and%20Web3/resources-280.md) · [blog](https://blogs.drix10.com/categories/crypto-and-web3) |
| [Decentralized AI](Decentralized%20AI/) | 285 | [ChainGPT Pad Public Sale excess refund option announced](https://github.com/Drix10/ai-resources/blob/main/Decentralized%20AI/resources-285.md) · [blog](https://blogs.drix10.com/categories/decentralized-ai) |
| [The Exponential Future](The%20Exponential%20Future/) | 283 | [Global Central Bank rate actions in 2026 rate changes listed](https://github.com/Drix10/ai-resources/blob/main/The%20Exponential%20Future/resources-283.md) · [blog](https://blogs.drix10.com/categories/the-exponential-future) |
| [AI Education](AI%20Education/) | 300 | [Claude Opus 5.6 launch improves vision and testing benchmarks](https://github.com/Drix10/ai-resources/blob/main/AI%20Education/resources-300.md) · [blog](https://blogs.drix10.com/categories/ai-education) |
| [AI in Enterprise Applications](AI%20in%20Enterprise%20Applications/) | 289 | [Raycast Clipboard History control adds retention limits and app exclusions](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Enterprise%20Applications/resources-289.md) · [blog](https://blogs.drix10.com/categories/ai-in-enterprise-applications) |
| [Interesting Finds](Interesting%20Finds/) | 269 | [Model 7 beats 30 Mythos-5.2 and 100 Opus-5.5 agents](https://github.com/Drix10/ai-resources/blob/main/Interesting%20Finds/resources-269.md) · [blog](https://blogs.drix10.com/categories/interesting-finds) |
| [Investors and Venture Capital](Investors%20and%20Venture%20Capital/) | 279 | [Pigment acquisition by SAP for ~$3bn, $2b to investors](https://github.com/Drix10/ai-resources/blob/main/Investors%20and%20Venture%20Capital/resources-279.md) · [blog](https://blogs.drix10.com/categories/investors-and-venture-capital) |
| [Cybersecurity and Tech](Cybersecurity%20and%20Tech/) | 261 | [Vimm's Lair download trojan 14.4MB installer_setup.exe replacement](https://github.com/Drix10/ai-resources/blob/main/Cybersecurity%20and%20Tech/resources-261.md) · [blog](https://blogs.drix10.com/categories/cybersecurity-and-tech) |
| [Neuroscience and AI](Neuroscience%20and%20AI/) | 269 | [Deep cervical lymphatic-venous anastomosis surgery enters trials](https://github.com/Drix10/ai-resources/blob/main/Neuroscience%20and%20AI/resources-269.md) · [blog](https://blogs.drix10.com/categories/neuroscience-and-ai) |
| [PR and Communications](PR%20and%20Communications/) | 267 | [Are we in the middle of the next crypto war? AI labs limit cryptanalysis](https://github.com/Drix10/ai-resources/blob/main/PR%20and%20Communications/resources-267.md) · [blog](https://blogs.drix10.com/categories/pr-and-communications) |
| [Quantum Computing](Quantum%20Computing/) | 266 | [Benchmark Reviews – 5 new reviews, 4 Verified, 1 Flawed](https://github.com/Drix10/ai-resources/blob/main/Quantum%20Computing/resources-266.md) · [blog](https://blogs.drix10.com/categories/quantum-computing) |
| [Spatial Computing](Spatial%20Computing/) | 263 | [Antigravity app launches today on Android and iOS](https://github.com/Drix10/ai-resources/blob/main/Spatial%20Computing/resources-263.md) · [blog](https://blogs.drix10.com/categories/spatial-computing) |
| [Tech Companies and News](Tech%20Companies%20and%20News/) | 259 | [Costco uses $490 million tariff refunds to cut prices](https://github.com/Drix10/ai-resources/blob/main/Tech%20Companies%20and%20News/resources-259.md) · [blog](https://blogs.drix10.com/categories/tech-companies-and-news) |
| [Tech Journalists and VIPs](Tech%20Journalists%20and%20VIPs/) | 258 | [Voyager model builds Blender rally car scene from description](https://github.com/Drix10/ai-resources/blob/main/Tech%20Journalists%20and%20VIPs/resources-258.md) · [blog](https://blogs.drix10.com/categories/tech-journalists-and-vips) |
| [World News and Updates](World%20News%20and%20Updates/) | 254 | [Sergio Jesus Rodriguez arrested, charges for novel inspiring murder](https://github.com/Drix10/ai-resources/blob/main/World%20News%20and%20Updates/resources-254.md) · [blog](https://blogs.drix10.com/categories/world-news-and-updates) |

---

<div align="center">

[Star the repo](https://github.com/Drix10/ai-resources) to keep it handy and help others find it, or [suggest a source](https://github.com/Drix10/ai-resources/issues/new/choose).

[Read on the blog](https://blogs.drix10.com) · [RSS feed](https://blogs.drix10.com/rss.xml) · [Use it from your AI agent](https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md)

<sub>Summaries © Drishtant Ghosh, licensed [CC BY 4.0](LICENSE). Every digest links to its original post where one exists; the posts and linked pages belong to their authors.</sub>

</div>
