# AI Resources Pipeline

The engine behind this repository: it reads hand-picked X lists, writes grounded technical briefings with an LLM, rejects any number, unit, model version or name that is not in the source, commits them here and publishes the [blog](../blog) (search, RSS, llms.txt, OG images). One `npm start` per run. It has written the 100,000+ briefings in this repository and its ~2,000-article blog without a human in the loop.

> The fact gates in `src/services/llm.js` are the part worth stealing if you build with LLMs and care about them not making things up.

## How it keeps the model honest

Most AI content bots paste a post into a model and publish whatever comes back. This one treats the model as an untrusted writer:

- **Grounding gates in code.** Every number must appear in the source post, with its own unit and currency (`$10 billion` is not the post's `$10 million`). Every versioned model name must match (`GPT-6` is not the post's `GPT-4`). Every capitalised name in the title, labels and prose must come from the post or its author's handles. A failed draft gets one rewrite with the exact problems listed, then it is dropped.
- **The model never writes a link.** Resource links are copied from the post by code (t.co links resolved to where they go), so they cannot be invented, duplicated or left empty.
- **Thin posts are skipped.** The writer scores each post's value; a post with nothing concrete is consumed without publishing.
- **Writer picked by benchmark.** 9 models, 30 real posts, judged for faithfulness, specificity and publishability. The winner, `openai/gpt-oss-120b`, is the default, with `qwen/qwen3.7-flash` as its fallback (about $0.0001 a briefing on OpenRouter).
- **Banned words.** A hype word is rejected unless the source itself uses it.
- **Safe to point at a public repo.** Credentials, webhooks, keys and internal IPs are redacted before any commit. Duplicates are caught across categories within a run.
- **Tested offline.** `npm test` runs every suite without network or keys.

## How a run works

```mermaid
flowchart TD
    A["Hand-picked X lists, one set per category (Selenium on your logged-in Chrome)"] --> B["One briefing per strong post (OpenRouter, NVIDIA NIM, Ollama or Claude)"]
    B --> C["Fact gates: numbers, units, versions and names must be in the post; links copied by code; secrets redacted"]
    C -->|"fails: one rewrite, then dropped"| B
    C --> D["Batched commits to a run branch (1-8 digests each), merged by a pull request; the README category list refreshed"]
    D --> E["Topic pages, TIMELINE.md, signals and the weekly Hugging Face dataset"]
    D --> F["Blog: search index rebuilt, site built, pushed only if the build passes; the blog server picks it up"]
```

One `npm start` is one full run, start to finish. There is no scheduler: run it again, or schedule it with your OS, for the next batch. One run at a time (`.pipeline.lock`); Ctrl+C stops at the next step.

**Search-first titles.** Titles open with the name a reader searches for; each digest's lead item becomes the page title and slug.

**Run report.** Every run counts what happened to each source: posts read, dropped as thin, duplicates, rejected with the gate's own reason text, written, queued, failed. The totals go out as one line at the end of the log, and the same numbers (plus the reasons, most frequent first) are written to `pipeline/data/run-report.json`, which is not committed. Compare that file between runs to see whether a change to the gates rejected more than before. `pipeline/src/utils/runReport.js` holds the counting; `generateMarkdownBatched` folds each folder's counts in as it finishes, and the run writes the file at the end.

## Requirements

- Node.js 20 or newer, and Git with push access to your copy of this repository (the run pushes the blog from the checkout it runs in).
- Google Chrome. The pipeline drives your logged-in Chrome over remote debugging on port 9222 (profile in `~/chrome-debug`); `npm start` launches it if it is not running. Log in to x.com in that window once.
- A writer, chosen per job with `LLM_PROVIDER` (and `LLM_ARTICLE_PROVIDER`): an [OpenRouter](https://openrouter.ai) API key (the default, with NVIDIA NIM as its fallback), NVIDIA NIM, a local Ollama model, or a Claude subscription through the [Claude Code](https://docs.anthropic.com/en/docs/claude-code) CLI (`claude`, signed in once).
- A GitHub personal access token with `repo` scope (`GITHUB_PAT`) for the repository the briefings go to.

## Setup

```bash
git clone https://github.com/Drix10/ai-resources.git   # or your fork
cd ai-resources/pipeline
npm install
npm --prefix ../blog install      # the blog is built before every push
cp .env.example .env              # then fill in your keys (see Configuration)
npm test                          # runs offline, against a temporary state folder
```

Point `GITHUB_USERNAME` / `GITHUB_REPONAME` at your own repository and edit the categories (`folders` in `config/index.js`) to run a knowledge base on your own lists.

## Usage

```bash
npm start                    # one full run, then exit
npm run seo:audit -- <url>   # audit a deployed blog for SEO issues
```

## Configuration

Every setting is in [`.env.example`](.env.example) with a comment and a working default. The essentials:

| Variable | Purpose |
| --- | --- |
| `LLM_PROVIDER` | Who writes: `openrouter` (default), `nvidia`, `local` or `claude`; per-job overrides and the Claude models in `.env.example` |
| `OPENROUTER_API_KEY` | Article writing (provider `openrouter`) |
| `GITHUB_PAT`, `GITHUB_USERNAME`, `GITHUB_REPONAME` | The repository the briefings are committed to |
| `KB_TOPICS` | On by default: at the end of a run, at most once a day, `topics/<slug>.md` (the newest 100 briefings per company or theme in `config/topics.js`, with an index at `topics/README.md`) and `TIMELINE.md` (model and product releases by month), committed on the run branch only when a page changed |
| `HF_TOKEN`, `HF_DATASET`, `HF_DATASET_REPO` | On once `HF_TOKEN` (a Hugging Face write token) is set: when the last upload is 7+ days old, the repository is published as a dataset (one Parquet file and a card linking back to GitHub) |
| `NVIDIA_API_KEY` | NVIDIA NIM (provider `nvidia`, and the fallback for `openrouter` and `claude`) |
| `AUTHOR_NAME`, `AUTHOR_HANDLE`, `AUTHOR_EMAIL`, `AUTHOR_WEBSITE_URL` (and `AUTHOR_*_URL` links) | Your identity: commit author, article bylines and footers |
| `CANONICAL_BASE_URL` | The blog's public address (articles link to it) |

## Add-ons

Extra work can run beside the articles without touching this code: a wrapper starts the run with an add-on,

```js
require("./ai-resources/pipeline/start-app").launch({ addon: require("./my-addon") });
```

where the add-on has any of:

- `passes(ctx)`: `[{ name, site, on(), run(ctx) }]`, run beside the articles, each at most once per ~25 minutes, under its site's browser lock (`site` "x" shares the pipeline's X session);
- `afterArticle`: `{ site, run(ctx) }`, after each prepared article while the next one is written;
- `cleanup()`: releases what it holds, at the end of the run and on a stop.

`ctx` is `{ twitter, xReady(), halted() }`: the pipeline's X session, whether X is up this run, and whether the run is stopping. An add-on's failures are logged and never fail the run. `src/services/llm.js` takes "comment" and "viral" jobs on their own provider settings for add-ons that write.

## Layout

```
index.js, start-app.js   entry points: one run; the Chrome check before it (launch({ addon }) for wrappers)
config/                  settings (config/index.js) and the topic pages' list (config/topics.js)
src/services/            cron.js (the run), twitter.js (X lists), llm.js (writer + fact gates), github.js,
                         kbTopics.js, signals.js, hfDataset.js, claude.js
src/utils/               helpers (logging, blog index), pageFetch, chromeLauncher
scripts/                 pipeline-lock.js, seo-audit.mjs
tests/                   node:test suites (offline; tests/_env.js isolates state)
data/                    machine-local run state (git-ignored)
```

The blog it publishes is [`../blog`](../blog), and that folder's README covers the server it runs on.

## Troubleshooting

- **"The pipeline is running" / lock held.** Another run is active, or one crashed: a lock whose process is gone is taken over automatically.
- **Chrome not reachable on 9222.** Close every Chrome window and run `npm start` again; it relaunches Chrome with remote debugging on your profile.
- **X shows a login wall.** Log in to x.com in the debugging Chrome window once; the session persists in its profile.
- **Articles stop with 401/402 from OpenRouter.** The key is invalid or out of credit; the run stops writing rather than publishing anything unchecked.
- **The blog is not pushed.** The site build failed; nothing is pushed until `npm --prefix ../blog run build` passes. The run also never pushes from a branch other than `main`, or over your own unpushed commits.

## License

[MIT](LICENSE). The briefings it produced in this repository are CC BY 4.0.
