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

**11,936 digests in 41 categories.** Each row links the folder, then its newest briefing.

| Category | Digests | Newest briefing |
| --- | ---: | --- |
| [AI Developer Tools](AI%20Developer%20Tools/) | 331 | [GPT-6.2 Cyber launch with 82.7% ACE benchmark](https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-334.md) · [blog](https://blogs.drix10.com/categories/ai-developer-tools) |
| [AI Leaders and Thinkers](AI%20Leaders%20and%20Thinkers/) | 322 | [Ember EV Sales Data Tracker records 1 in 4 cars sold fully electric](https://github.com/Drix10/ai-resources/blob/main/AI%20Leaders%20and%20Thinkers/resources-322.md) · [blog](https://blogs.drix10.com/categories/ai-leaders-and-thinkers) |
| [AI Companies and Ventures](AI%20Companies%20and%20Ventures/) | 321 | [Claude Opus 5.6 and Sonnet 5.6 available in Grok Build](https://github.com/Drix10/ai-resources/blob/main/AI%20Companies%20and%20Ventures/resources-321.md) · [blog](https://blogs.drix10.com/categories/ai-companies-and-ventures) |
| [CS Academics](CS%20Academics/) | 331 | [GPT-Live-1.2 default voice model, adds full-duplex video](https://github.com/Drix10/ai-resources/blob/main/CS%20Academics/resources-331.md) · [blog](https://blogs.drix10.com/categories/cs-academics) |
| [Tech VIPs](Tech%20VIPs/) | 322 | [Rattle programming language release, 100ms edit-to-binary](https://github.com/Drix10/ai-resources/blob/main/Tech%20VIPs/resources-322.md) · [blog](https://blogs.drix10.com/categories/tech-vips) |
| [VC Firms](VC%20Firms/) | 324 | [Venture Capital - Bay Area takes 51% of global VC 2026](https://github.com/Drix10/ai-resources/blob/main/VC%20Firms/resources-324.md) · [blog](https://blogs.drix10.com/categories/vc-firms) |
| [Devs, Designers, DevRel](Devs,%20Designers,%20DevRel/) | 324 | [OpenAI Voyager announced, access to AI leaps](https://github.com/Drix10/ai-resources/blob/main/Devs%2C%20Designers%2C%20DevRel/resources-324.md) · [blog](https://blogs.drix10.com/categories/devs-designers-devrel) |
| [Tech Infrastructure](Tech%20Infrastructure/) | 299 | [Claude Sonnet 5.6 and Opus 5.6 rank #2-#3 on MacroscopeBench](https://github.com/Drix10/ai-resources/blob/main/Tech%20Infrastructure/resources-299.md) · [blog](https://blogs.drix10.com/categories/tech-infrastructure) |
| [Founders and Entrepreneurs](Founders%20and%20Entrepreneurs/) | 287 | [Earendil raises funding round led by USV, adds Pi Durable and Pi Roam](https://github.com/Drix10/ai-resources/blob/main/Founders%20and%20Entrepreneurs/resources-287.md) · [blog](https://blogs.drix10.com/categories/founders-and-entrepreneurs) |
| [AI Organizations and Media](AI%20Organizations%20and%20Media/) | 317 | [Astra Guide VLA achieves 97.1% success on RoboMME](https://github.com/Drix10/ai-resources/blob/main/AI%20Organizations%20and%20Media/resources-317.md) · [blog](https://blogs.drix10.com/categories/ai-organizations-and-media) |
| [AI Powered Film and Media](AI%20Powered%20Film%20and%20Media/) | 285 | [nano-banana-3-live2d-rig - 25-part WebGL2 viewer](https://github.com/Drix10/ai-resources/blob/main/AI%20Powered%20Film%20and%20Media/resources-285.md) · [blog](https://blogs.drix10.com/categories/ai-powered-film-and-media) |
| [AI Holodeck and Virtual Worlds](AI%20Holodeck%20and%20Virtual%20Worlds/) | 305 | [Opus 5.6 usage limits double on eligible plans until Jan 3](https://github.com/Drix10/ai-resources/blob/main/AI%20Holodeck%20and%20Virtual%20Worlds/resources-305.md) · [blog](https://blogs.drix10.com/categories/ai-holodeck-and-virtual-worlds) |
| [AI Artists and Creators](AI%20Artists%20and%20Creators/) | 292 | [Claude 2x usage boost until Jan 3 4pm PT](https://github.com/Drix10/ai-resources/blob/main/AI%20Artists%20and%20Creators/resources-292.md) · [blog](https://blogs.drix10.com/categories/ai-artists-and-creators) |
| [AI in Healthcare and Science](AI%20in%20Healthcare%20and%20Science/) | 307 | [AI grantmaking engine version with 2,411 orgs mapped](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Healthcare%20and%20Science/resources-307.md) · [blog](https://blogs.drix10.com/categories/ai-in-healthcare-and-science) |
| [AI Generated Music and Audio](AI%20Generated%20Music%20and%20Audio/) | 304 | [Voxtral Transcribe 3.1 ranks #3/#4 on DAIS-2](https://github.com/Drix10/ai-resources/blob/main/AI%20Generated%20Music%20and%20Audio/resources-304.md) · [blog](https://blogs.drix10.com/categories/ai-generated-music-and-audio) |
| [AI Consulting and Expertise](AI%20Consulting%20and%20Expertise/) | 293 | [Llama Guard 3 8B guardrail test and WeightWatcher layer analysis](https://github.com/Drix10/ai-resources/blob/main/AI%20Consulting%20and%20Expertise/resources-293.md) · [blog](https://blogs.drix10.com/categories/ai-consulting-and-expertise) |
| [AI Professionals and Community](AI%20Professionals%20and%20Community/) | 294 | [Nibbling release – matches Inkling 2 Small on 15 benchmarks](https://github.com/Drix10/ai-resources/blob/main/AI%20Professionals%20and%20Community/resources-294.md) · [blog](https://blogs.drix10.com/categories/ai-professionals-and-community) |
| [AI Policy and Ethical Considerations](AI%20Policy%20and%20Ethical%20Considerations/) | 282 | [Claude Opus 5.6 and Claude Sonnet 5.6 released](https://github.com/Drix10/ai-resources/blob/main/AI%20Policy%20and%20Ethical%20Considerations/resources-282.md) · [blog](https://blogs.drix10.com/categories/ai-policy-and-ethical-considerations) |
| [AI in Real Estate and Property Tech](AI%20in%20Real%20Estate%20and%20Property%20Tech/) | 286 | [pbr 667 PBR materials library released with WebGL viewer](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Real%20Estate%20and%20Property%20Tech/resources-286.md) · [blog](https://blogs.drix10.com/categories/ai-in-real-estate-and-property-tech) |
| [AI and Robotics Applications](AI%20and%20Robotics%20Applications/) | 302 | [GPT-Ada recreation of Malé, Maldives with 881,842 objects](https://github.com/Drix10/ai-resources/blob/main/AI%20and%20Robotics%20Applications/resources-302.md) · [blog](https://blogs.drix10.com/categories/ai-and-robotics-applications) |
| [AI Driven Vehicles and Transportation](AI%20Driven%20Vehicles%20and%20Transportation/) | 297 | [AutoCOLMAP for 3D Gaussian Splatting, 91% frames](https://github.com/Drix10/ai-resources/blob/main/AI%20Driven%20Vehicles%20and%20Transportation/resources-297.md) · [blog](https://blogs.drix10.com/categories/ai-driven-vehicles-and-transportation) |
| [AI for Content Creation and Marketing](AI%20for%20Content%20Creation%20and%20Marketing/) | 295 | [GTM WILL CHANGE IN 2027 - AI inbox facts boost replies 7.6%](https://github.com/Drix10/ai-resources/blob/main/AI%20for%20Content%20Creation%20and%20Marketing/resources-295.md) · [blog](https://blogs.drix10.com/categories/ai-for-content-creation-and-marketing) |
| [AR VR Companies and Development](AR%20VR%20Companies%20and%20Development/) | 291 | [Kiri Engine Remy 3.5M users, adds Gaussian Splatting](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Companies%20and%20Development/resources-291.md) · [blog](https://blogs.drix10.com/categories/ar-vr-companies-and-development) |
| [AR VR Professionals and Community](AR%20VR%20Professionals%20and%20Community/) | 285 | [Muse Glimmer 1.5 runs 142 tok/s on laptop](https://github.com/Drix10/ai-resources/blob/main/AR%20VR%20Professionals%20and%20Community/resources-285.md) · [blog](https://blogs.drix10.com/categories/ar-vr-professionals-and-community) |
| [Climate and Weather Technology](Climate%20and%20Weather%20Technology/) | 282 | [Analysis: Fossil-fuel CO2 emissions set to dip in 2026 as Iran conflict hits oil use](https://github.com/Drix10/ai-resources/blob/main/Climate%20and%20Weather%20Technology/resources-282.md) · [blog](https://blogs.drix10.com/categories/climate-and-weather-technology) |
| [Computer Vision and AI Applications](Computer%20Vision%20and%20AI%20Applications/) | 289 | [Voxtral Transcribe 3.1 ranks #3 and #4 on DAIS-2](https://github.com/Drix10/ai-resources/blob/main/Computer%20Vision%20and%20AI%20Applications/resources-289.md) · [blog](https://blogs.drix10.com/categories/computer-vision-and-ai-applications) |
| [Crypto and Web3](Crypto%20and%20Web3/) | 279 | [Solana inflation rate drops 57% over 3 years, supply stats](https://github.com/Drix10/ai-resources/blob/main/Crypto%20and%20Web3/resources-279.md) · [blog](https://blogs.drix10.com/categories/crypto-and-web3) |
| [Decentralized AI](Decentralized%20AI/) | 284 | [FLR staking reaches 23B, 54% share new high](https://github.com/Drix10/ai-resources/blob/main/Decentralized%20AI/resources-284.md) · [blog](https://blogs.drix10.com/categories/decentralized-ai) |
| [The Exponential Future](The%20Exponential%20Future/) | 282 | [Opus 5.6 outperforms Opus 5.5 at similar or lower cost per task](https://github.com/Drix10/ai-resources/blob/main/The%20Exponential%20Future/resources-282.md) · [blog](https://blogs.drix10.com/categories/the-exponential-future) |
| [AI Education](AI%20Education/) | 299 | [Muse Glimmer 1.5 runs on single GPU with 32GB RAM](https://github.com/Drix10/ai-resources/blob/main/AI%20Education/resources-299.md) · [blog](https://blogs.drix10.com/categories/ai-education) |
| [AI in Enterprise Applications](AI%20in%20Enterprise%20Applications/) | 288 | [NVIDIA DGX B300 offers 8 GPUs, 144 petaFLOPs inference](https://github.com/Drix10/ai-resources/blob/main/AI%20in%20Enterprise%20Applications/resources-288.md) · [blog](https://blogs.drix10.com/categories/ai-in-enterprise-applications) |
| [Interesting Finds](Interesting%20Finds/) | 269 | [Model 7 beats 30 Mythos-5.2 and 100 Opus-5.5 agents](https://github.com/Drix10/ai-resources/blob/main/Interesting%20Finds/resources-269.md) · [blog](https://blogs.drix10.com/categories/interesting-finds) |
| [Investors and Venture Capital](Investors%20and%20Venture%20Capital/) | 278 | [Opus 5.6 saturates ViBench, 30 points above prior best](https://github.com/Drix10/ai-resources/blob/main/Investors%20and%20Venture%20Capital/resources-278.md) · [blog](https://blogs.drix10.com/categories/investors-and-venture-capital) |
| [Cybersecurity and Tech](Cybersecurity%20and%20Tech/) | 260 | [TrustedSec Community Involvement – K12 sponsorship and outreach](https://github.com/Drix10/ai-resources/blob/main/Cybersecurity%20and%20Tech/resources-260.md) · [blog](https://blogs.drix10.com/categories/cybersecurity-and-tech) |
| [Neuroscience and AI](Neuroscience%20and%20AI/) | 268 | [AccelPhD program – NSF aims six-year BS-PhD track](https://github.com/Drix10/ai-resources/blob/main/Neuroscience%20and%20AI/resources-268.md) · [blog](https://blogs.drix10.com/categories/neuroscience-and-ai) |
| [PR and Communications](PR%20and%20Communications/) | 266 | [Proton Translate launches private service, 75 languages](https://github.com/Drix10/ai-resources/blob/main/PR%20and%20Communications/resources-266.md) · [blog](https://blogs.drix10.com/categories/pr-and-communications) |
| [Quantum Computing](Quantum%20Computing/) | 265 | [Fire Opal FTQC Synthesizer v1.0 uses >3x fewer T gates](https://github.com/Drix10/ai-resources/blob/main/Quantum%20Computing/resources-265.md) · [blog](https://blogs.drix10.com/categories/quantum-computing) |
| [Spatial Computing](Spatial%20Computing/) | 262 | [Astra renders 768 native 4K frames on M5 Max](https://github.com/Drix10/ai-resources/blob/main/Spatial%20Computing/resources-262.md) · [blog](https://blogs.drix10.com/categories/spatial-computing) |
| [Tech Companies and News](Tech%20Companies%20and%20News/) | 258 | [Macintosh Classic restoration, The Grouch surprise, 4MB RAM](https://github.com/Drix10/ai-resources/blob/main/Tech%20Companies%20and%20News/resources-258.md) · [blog](https://blogs.drix10.com/categories/tech-companies-and-news) |
| [Tech Journalists and VIPs](Tech%20Journalists%20and%20VIPs/) | 258 | [Voyager model builds Blender rally car scene from description](https://github.com/Drix10/ai-resources/blob/main/Tech%20Journalists%20and%20VIPs/resources-258.md) · [blog](https://blogs.drix10.com/categories/tech-journalists-and-vips) |
| [World News and Updates](World%20News%20and%20Updates/) | 253 | [US pension funds buy $63B US equities by month-end](https://github.com/Drix10/ai-resources/blob/main/World%20News%20and%20Updates/resources-253.md) · [blog](https://blogs.drix10.com/categories/world-news-and-updates) |

---

<div align="center">

[Star the repo](https://github.com/Drix10/ai-resources) to keep it handy and help others find it, or [suggest a source](https://github.com/Drix10/ai-resources/issues/new/choose).

[Read on the blog](https://blogs.drix10.com) · [RSS feed](https://blogs.drix10.com/rss.xml) · [Use it from your AI agent](https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md)

<sub>Summaries © Drishtant Ghosh, licensed [CC BY 4.0](LICENSE). Every digest links to its original post where one exists; the posts and linked pages belong to their authors.</sub>

</div>
