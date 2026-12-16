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
| `search_briefings(query, category?, limit?, since?, until?, source?)` | Keyword search, newest first; `until` bounds the date range and `source` keeps briefings citing one X handle |
| `latest(category?, limit?, until?, source?)` | The newest briefings, overall or for one category, optionally bounded by date or source handle |
| `latest_by_company(company, days?, limit?)` | What one company, lab or product shipped lately |
| `get_briefing(id)` | One briefing in full, with every source link |
| `list_categories()` | Every category with its count |
| `trending(category?, limit?)` | The names rising this week, with their sources |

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

**11,844 digests in 41 categories.** Each row links the folder, then its newest briefing.

| Category | Digests | Newest briefing |
| --- | ---: | --- |
| [AI Developer Tools](AI%20Developer%20Tools/) | 328 | [Gemini Decision 2 launch – reads media, $0.10 per 1M tokens, free output](https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-331.md) · [blog](https://blogs.drix10.com/categories/ai-developer-tools) |
| [AI Leaders and Thinkers](AI%20Leaders%20and%20Thinkers/) | 320 | [Fidelity FBTC inflow $606M, IBIT outflow $42M](https://github.com/Drix10/ai-resources/blob/main/AI%20Leaders%20and%20Thinkers/resources-320.md) · [blog](https://blogs.drix10.com/categories/ai-leaders-and-thinkers) |
| [AI Companies and Ventures](AI%20Companies%20and%20Ventures/) | 319 | [GPT-6.3 Astra tops Franka leaderboard with 62% success](https://github.com/Drix10/ai-resources/blob/main/AI%20Companies%20and%20Ventures/resources-319.md) · [blog](https://blogs.drix10.com/categories/ai-companies-and-ventures) |
| [CS Academics](CS%20Academics/) | 330 | [White House AI safety institute proposal, funding by tech companies](https://github.com/Drix10/ai-resources/blob/main/CS%20Academics/resources-330.md) · [blog](https://blogs.drix10.com/categories/cs-academics) |
| [Tech VIPs](Tech%20VIPs/) | 321 | [Ollie: 60-70% off the first box in Ollie ads (The Farmer's Dog: 50%)](https://github.com/Drix10/ai-resources/blob/main/Tech%20VIPs/resources-321.md) · [blog](https://blogs.drix10.com/categories/tech-vips) |
| [VC Firms](VC%20Firms/) | 322 | [Wealth Management Juggernaut - $136.9T AUM by 2031](https://github.com/Drix10/ai-resources/blob/main/VC%20Firms/resources-322.md) · [blog](https://blogs.drix10.com/categories/vc-firms) |
| [Devs, Designers, DevRel](Devs,%20Designers,%20DevRel/) | 322 | [Codex for Open Source renewed, grants doubled to 10,000](https://github.com/Drix10/ai-resources/blob/main/Devs%2C%20Designers%2C%20DevRel/resources-322.md) · [blog](https://blogs.drix10.com/categories/devs-designers-devrel) |
| [Tech Infrastructure](Tech%20Infrastructure/) | 296 | [BeyondTrust AI Agent Security GA – separates agents](https://github.com/Drix10/ai-resources/blob/main/Tech%20Infrastructure/resources-296.md) · [blog](https://blogs.drix10.com/categories/tech-infrastructure) |
| [Founders and Entrepreneurs](Founders%20and%20Entrepreneurs/) | 285 | [Gemini Decision 2 launch with $0.10 per 1M tokens, 120-170 ms latency](https://github.com/Drix10/ai-resources/blob/main/Founders%20and%20Entrepreneurs/resources-285.md) · [blog](https://blogs.drix10.com/categories/founders-and-entrepreneurs) |
| [AI Organizations and Media](AI%20Organizations%20and%20Media/) | 314 | [Huntington’s disease – progression slowed 75% in gene therapy trial](https://github.com/Drix10/ai-resources/blob/main/AI%20Organizations%20and%20Media/resources-314.md) · [blog](https://blogs.drix10.com/categories/ai-organizations-and-media) |
| [AI Powered Film and Media](AI%20Powered%20Film%20and%20Media/) | 284 | [Claude and Gemini process 3,245 clips for BOSS bloopers](https://github.com/Drix10/ai-resources/blob/main/AI%20Powered%20Film%20and%20Media/resources-284.md) · [blog](https://blogs.drix10.com/categories/ai-powered-film-and-media) |
| [AI Holodeck and Virtual Worlds](AI%20Holodeck%20and%20Virtual%20Worlds/) | 302 | [Trace released – #1 on 8 public 3D hand pose benchmarks](https://github.com/Drix10/ai-resources/blob/main/AI%20Holodeck%20and%20Virtual%20Worlds/resources-302.md) · [blog](https://blogs.drix10.com/categories/ai-holodeck-and-virtual-worlds) |
| [AI Artists and Creators](AI%20Artists%20and%20Creators/) | 290 | [UK government commits £300m AI hardware funding under £1.1bn plan](https://github.com/Drix10/ai-resources/blob/main/AI%20Artists%20and%20Creators/resources-290.md) · [blog](https://blogs.drix10.com/categories/ai-artists-and-creators) |
| [AI in Healthcare and Science](AI%20in%20Healthcare%20and%20Science/) | 304 | [Helicobacter pylori in gastric tumors reduces immunotherapy response](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Healthcare%20and%20Science/resources-304.md) · [blog](https://blogs.drix10.com/categories/ai-in-healthcare-and-science) |
| [AI Generated Music and Audio](AI%20Generated%20Music%20and%20Audio/) | 302 | [Fish Audio Realtime-1 Mini launch, 35B model at $1.20/hr](https://github.com/Drix10/ai-resources/blob/main/AI%20Generated%20Music%20and%20Audio/resources-302.md) · [blog](https://blogs.drix10.com/categories/ai-generated-music-and-audio) |
| [AI Consulting and Expertise](AI%20Consulting%20and%20Expertise/) | 290 | [Born of the Tide 105-minute AI animated feature](https://github.com/Drix10/ai-resources/blob/main/AI%20Consulting%20and%20Expertise/resources-290.md) · [blog](https://blogs.drix10.com/categories/ai-consulting-and-expertise) |
| [AI Professionals and Community](AI%20Professionals%20and%20Community/) | 292 | [(4/3 - ε)-approximation for graphic TSP – better-than-4/3 algorithm announced](https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-292.md) · [blog](https://blogs.drix10.com/categories/ai-professionals-and-community) |
| [AI Policy and Ethical Considerations](AI%20Policy%20and%20Ethical%20Considerations/) | 280 | [Astra 6.3 solves private math benchmark in 26 seconds](https://github.com/Drix10/ai-resources/blob/main/AI%20Policy%20and%20Ethical%20Considerations/resources-280.md) · [blog](https://blogs.drix10.com/categories/ai-policy-and-ethical-considerations) |
| [AI in Real Estate and Property Tech](AI%20in%20Real%20Estate%20and%20Property%20Tech/) | 283 | [Aseprite MCP – Rust server adds 144 tools and fast batch editing](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Real%20Estate%20and%20Property%20Tech/resources-283.md) · [blog](https://blogs.drix10.com/categories/ai-in-real-estate-and-property-tech) |
| [AI and Robotics Applications](AI%20and%20Robotics%20Applications/) | 299 | [GEODNET RTK – free 14-day trial for centimeter precision](https://github.com/Drix10/ai-resources/blob/main/AI%20and%20Robotics%20Applications/resources-299.md) · [blog](https://blogs.drix10.com/categories/ai-and-robotics-applications) |
| [AI Driven Vehicles and Transportation](AI%20Driven%20Vehicles%20and%20Transportation/) | 294 | [AEye signs multi-year deal with Anduril for Apollo lidar](https://github.com/Drix10/ai-resources/blob/main/AI%20Driven%20Vehicles%20and%20Transportation/resources-294.md) · [blog](https://blogs.drix10.com/categories/ai-driven-vehicles-and-transportation) |
| [AI for Content Creation and Marketing](AI%20for%20Content%20Creation%20and%20Marketing/) | 292 | [Instantly Email Verifier upgrade finds 86% valid emails](https://github.com/Drix10/ai-resources/blob/main/AI%20for%20Content%20Creation%20and%20Marketing/resources-292.md) · [blog](https://blogs.drix10.com/categories/ai-for-content-creation-and-marketing) |
| [AR VR Companies and Development](AR%20VR%20Companies%20and%20Development/) | 288 | [slam pipeline achieves 180fps, lasv2 60fps on NPU](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Companies%20and%20Development/resources-288.md) · [blog](https://blogs.drix10.com/categories/ar-vr-companies-and-development) |
| [AR VR Professionals and Community](AR%20VR%20Professionals%20and%20Community/) | 284 | [OpenAI math repo marginal update proof of Beal's conjecture](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Professionals%20and%20Community/resources-284.md) · [blog](https://blogs.drix10.com/categories/ar-vr-professionals-and-community) |
| [Climate and Weather Technology](Climate%20and%20Weather%20Technology/) | 280 | [Tornado Watch issued for Orange, Volusia, Seminole](https://github.com/Drix10/ai-resources/blob/main/Climate%20and%20Weather%20Technology/resources-280.md) · [blog](https://blogs.drix10.com/categories/climate-and-weather-technology) |
| [Computer Vision and AI Applications](Computer%20Vision%20and%20AI%20Applications/) | 288 | [PrimateBench dataset released with 10h video and 1.16M boxes](https://github.com/Drix10/ai-resources/blob/main/Computer%20Vision%20and%20AI%20Applications/resources-288.md) · [blog](https://blogs.drix10.com/categories/computer-vision-and-ai-applications) |
| [Crypto and Web3](Crypto%20and%20Web3/) | 278 | [Zcash implements 160-bit post-quantum security for transparent ZEC](https://github.com/Drix10/ai-resources/blob/main/Crypto%20and%20Web3/resources-278.md) · [blog](https://blogs.drix10.com/categories/crypto-and-web3) |
| [Decentralized AI](Decentralized%20AI/) | 281 | [Safe multisig live on GenLayer for treasury agents](https://github.com/Drix10/ai-resources/blob/main/Decentralized%20AI/resources-281.md) · [blog](https://blogs.drix10.com/categories/decentralized-ai) |
| [The Exponential Future](The%20Exponential%20Future/) | 279 | [SPX futures +40, support 6893, resistance 7029](https://github.com/Drix10/ai-resources/blob/main/The%20Exponential%20Future/resources-279.md) · [blog](https://blogs.drix10.com/categories/the-exponential-future) |
| [AI Education](AI%20Education/) | 296 | [Digital Citizenship & AI Literacy Checkpoints – launch with 25-question auto-marked checks](https://github.com/Drix10/ai-resources/blob/main/AI%20Education/resources-296.md) · [blog](https://blogs.drix10.com/categories/ai-education) |
| [AI in Enterprise Applications](AI%20in%20Enterprise%20Applications/) | 286 | [Rubrik support Sangfor hypervisor integration](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Enterprise%20Applications/resources-286.md) · [blog](https://blogs.drix10.com/categories/ai-in-enterprise-applications) |
| [Interesting Finds](Interesting%20Finds/) | 267 | [Syndicate seeks space, defense tech and AI startups, 4,000 members](https://github.com/Drix10/ai-resources/blob/main/Interesting%20Finds/resources-267.md) · [blog](https://blogs.drix10.com/categories/interesting-finds) |
| [Investors and Venture Capital](Investors%20and%20Venture%20Capital/) | 276 | [Vivoryon Therapeutics financing round €7 million for Varoglutamstat DKD trial](https://github.com/Drix10/ai-resources/blob/main/Investors%20and%20Venture%20Capital/resources-276.md) · [blog](https://blogs.drix10.com/categories/investors-and-venture-capital) |
| [Cybersecurity and Tech](Cybersecurity%20and%20Tech/) | 257 | [AsyncRAT climbs 31%, XMRig nearly triples, Grandoreiro up 73%](https://github.com/Drix10/ai-resources/blob/main/Cybersecurity%20and%20Tech/resources-257.md) · [blog](https://blogs.drix10.com/categories/cybersecurity-and-tech) |
| [Neuroscience and AI](Neuroscience%20and%20AI/) | 266 | [CRISPR was meant to transform medicine – hurdles detailed](https://github.com/Drix10/ai-resources/blob/main/Neuroscience%20and%20AI/resources-266.md) · [blog](https://blogs.drix10.com/categories/neuroscience-and-ai) |
| [PR and Communications](PR%20and%20Communications/) | 263 | [Microsoft Copilot surpasses 80 million weekly users](https://github.com/Drix10/ai-resources/blob/main/PR%20and%20Communications/resources-263.md) · [blog](https://blogs.drix10.com/categories/pr-and-communications) |
| [Quantum Computing](Quantum%20Computing/) | 262 | [Leiden Longevity Study finds four proteins linked to longer survival](https://github.com/Drix10/ai-resources/blob/main/Quantum%20Computing/resources-262.md) · [blog](https://blogs.drix10.com/categories/quantum-computing) |
| [Spatial Computing](Spatial%20Computing/) | 260 | [Astra reconstructs four shredded docs in 20 minutes](https://github.com/Drix10/ai-resources/blob/main/Spatial%20Computing/resources-260.md) · [blog](https://blogs.drix10.com/categories/spatial-computing) |
| [Tech Companies and News](Tech%20Companies%20and%20News/) | 256 | [Gemini Neon chooses usability over 2% capability](https://github.com/Drix10/ai-resources/blob/main/Tech%20Companies%20and%20News/resources-256.md) · [blog](https://blogs.drix10.com/categories/tech-companies-and-news) |
| [Tech Journalists and VIPs](Tech%20Journalists%20and%20VIPs/) | 256 | [Inflection Space Systems builds 10,000 satellites in 5 years](https://github.com/Drix10/ai-resources/blob/main/Tech%20Journalists%20and%20VIPs/resources-256.md) · [blog](https://blogs.drix10.com/categories/tech-journalists-and-vips) |
| [World News and Updates](World%20News%20and%20Updates/) | 252 | [Russian S-400 air defense systems re-export to Indonesia](https://github.com/Drix10/ai-resources/blob/main/World%20News%20and%20Updates/resources-252.md) · [blog](https://blogs.drix10.com/categories/world-news-and-updates) |

---

<div align="center">

[Star the repo](https://github.com/Drix10/ai-resources) to keep it handy and help others find it, or [suggest a source](https://github.com/Drix10/ai-resources/issues/new/choose).

[Read on the blog](https://blogs.drix10.com) · [RSS feed](https://blogs.drix10.com/rss.xml) · [Use it from your AI agent](https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md)

<sub>Summaries © Drishtant Ghosh, licensed [CC BY 4.0](LICENSE). Every digest links to its original post where one exists; the posts and linked pages belong to their authors.</sub>

</div>
