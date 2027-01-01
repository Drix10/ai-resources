/**
 * kbTopics.js
 *
 * Topic pages and a release timeline for the resources repo, rebuilt at most once a day at the end of a run
 * (KB_TOPICS, default on; the day of the last build is kept in data/kb-topics.json). Nothing here is fatal.
 *
 * - topics/<slug>.md: the newest briefings that mention one company or theme (config/topics.js), any category.
 * - topics/README.md: the index of those pages.
 * - TIMELINE.md: model and product releases by the labs in config/topics.js, newest first, by month; one line per
 *   story (several accounts posting the same release are one entry).
 * - SIGNALS.md, signals/signals.json and the blog's copy (blog/lib/signals.json): what is accelerating; signals/history.json
 *   (and blog/lib/signals-history.json): the last 12 full weeks of it, each as published that week
 *   (src/services/signals.js). blog/lib/topics.json: the topics and the timeline as data, for the blog.
 *
 * Source: the run branch's tarball, parsed by hfDataset.js (one download, no per-file API calls). Only pages
 * whose text differs from the tarball's copy are committed, all in one commit on the run's branch, so they
 * reach main with the run's pull request. Pages carry no build date, so an unchanged corpus commits nothing.
 */

const fs = require("fs");
const path = require("path");
const config = require("../../config");
const TOPICS = require("../../config/topics");
const hf = require("./hfDataset");
const { computeSignals, signalsHistory, signalsMarkdown } = require("./signals");
const { logger } = require("../utils/helpers");

const PER_TOPIC = 100;
const TIMELINE_MAX = 200;
// A headline that says something came out.
// ("pre-launch" is not one.)
const RELEASE_RE = /(?<!-)\b(?:releases?|released|launch(?:es|ed)?|ships|shipped|introduces|introduced|open-sources?|open-sourced|unveils?|unveiled|debuts?|rolls out|now available)\b/i;
// A named thing with a version ("Opus 5.5", "Omni 2.0", "V4.1"): what came out is a model or product.
const VERSIONED_RE = /\b[A-Z][\w-]*[ -]v?\d+\.\d+\b/;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const statePath = () => process.env.KB_TOPICS_STATE_PATH || path.join(__dirname, "..", "..", "data", "kb-topics.json");
const readState = () => {
  try { return JSON.parse(fs.readFileSync(statePath(), "utf8")) || {}; } catch { return {}; }
};
const writeState = (state) => {
  fs.mkdirSync(path.dirname(statePath()), { recursive: true });
  fs.writeFileSync(statePath(), JSON.stringify(state, null, 2));
};

// Headline plus first paragraph: where a briefing names what it is about (the key points drift to side mentions).
const lead = (row) => `${row.title}\n${String(row.text || "").split(/\n\s*\n/)[0]}`;
const matches = (topic, text) => topic.match.test(text);

// A release word can appear in a headline that is not a release: "Release Q&A", "release notes" and
// "release schedule" talk about one, "December 14 release" and "2026 release" date one that already
// happened, and "in 2026 releases" counts them.
const RELEASE_WORD = new RegExp(RELEASE_RE.source, "gi");
const NOTE_AFTER = /^\s*(?:notes?|q&a|qa|livestream|live stream|webinar|schedule|date|calendar|plan|roadmap|window|candidate|party)\b/i;
const MONTH_NAME = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DATED_BEFORE = new RegExp(`(?:\\b${MONTH_NAME}\\.?\\s+\\d{1,2}\\b|\\b(?:19|20)\\d{2}\\b|\\b\\d{1,2}\\s+${MONTH_NAME})[^\\p{L}\\p{N}]*$`, "iu");
const COUNTED_BEFORE = /(?:#\s?\d[\d,]*|(?<![\d.])\b\d[\d,]*)\s*$/;
const NAMED_NUMBER_BEFORE = /\p{Lu}[\p{L}\p{N}-]*\s+\d[\d,]*\s*$/u;
// A named thing with a version, integer or not: what came out, ahead of the release word.
const VERSIONED_NAME_RE = /\b[A-Z][\w-]*[ -]v?\d+(?:\.\d+)?\b/;

// Where the headline states a release, or -1 when every release word is a note, a date or a count.
const releaseIndex = (title) => {
  RELEASE_WORD.lastIndex = 0;
  let match;
  while ((match = RELEASE_WORD.exec(title))) {
    const after = title.slice(match.index + match[0].length);
    const before = title.slice(0, match.index);
    // Only the nouns take a note after them ("Release Notes", "launch date"); "introduces Notes" is a product.
    if (/^(?:release|launch)$/i.test(match[0]) && NOTE_AFTER.test(after)) continue;
    if (DATED_BEFORE.test(before)) continue;
    // "12 releases" is a count; "Llama 4 releases" is a model and its version.
    if (/^releases$/i.test(match[0]) && COUNTED_BEFORE.test(before) && !NAMED_NUMBER_BEFORE.test(before)) continue;
    return match.index;
  }
  return -1;
};

// A lab named only after the release word is usually the object of the release, not its subject
// ("Polymarket launches pricing for Nvidia H100 to 2028"). A passive agent still counts as the subject
// ("GR00T 2 released by NVIDIA"), and so does anything named before the release word.
const OBJECT_AFTER = /\b(?:for)\s+([^,;]{0,40})/i;

const isRelease = (row, topics = TOPICS) => {
  const index = releaseIndex(row.title);
  if (index < 0) return false;
  if (!VERSIONED_RE.test(row.title) && !topics.some((t) => t.lab && matches(t, row.title))) return false;
  const before = row.title.slice(0, index);
  if (VERSIONED_NAME_RE.test(before) || topics.some((t) => t.lab && matches(t, before))) return true;
  const object = OBJECT_AFTER.exec(row.title.slice(index));
  return !(object && topics.some((t) => t.lab && matches(t, object[1])));
};

// Dated rows newest first, then undated ones by digest number (newer within a category), one row per headline.
// The order is total (ties end on the row's own link), so the pages do not change with the order rows are read in.
const newestFirst = (rows) => {
  const day = (r) => r.date || "";
  // Code-unit comparison, not localeCompare: the same on every machine and locale.
  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  const sorted = [...rows].sort((a, b) =>
    cmp(day(b), day(a)) ||
    (b.digest_number || 0) - (a.digest_number || 0) ||
    cmp(String(a.category || ""), String(b.category || "")) ||
    cmp(String(a.title || ""), String(b.title || "")) ||
    cmp(link(a), link(b))
  );
  const seen = new Set();
  return sorted.filter((r) => {
    const key = r.title.toLowerCase();
    return !seen.has(key) && seen.add(key);
  });
};

const link = (row) => `${row.github_url}${row.anchor ? `#${row.anchor}` : ""}`;
const cell = (s) => String(s).replace(/[[\]]/g, "").replace(/</g, "&lt;").replace(/\|/g, "\\|");

const topicPage = (topic, rows) => {
  const shown = rows.slice(0, PER_TOPIC);
  return [
    `# ${topic.name}`,
    "",
    `${topic.about} ${shown.length === rows.length ? `${rows.length === 1 ? "The one briefing" : `All ${rows.length} briefings`}` : `The ${shown.length} newest of ${rows.length.toLocaleString("en-US")} briefings`} that mention it, from every category, newest first.`,
    "",
    "<sub>[All topics](README.md) · [Release timeline](../TIMELINE.md) · [All categories](../README.md)</sub>",
    "",
    "| Date | Briefing | Category |",
    "| --- | --- | --- |",
    ...shown.map((r) => `| ${r.date || ""} | [${cell(r.title)}](${link(r)}) | ${cell(r.category)} |`),
    "",
  ].join("\n");
};

const indexPage = (pages) => [
  "# Topics",
  "",
  "Briefings from every category, gathered by company and theme. Each page lists the newest " + PER_TOPIC + " that mention it; the [release timeline](../TIMELINE.md) lists model and product launches by month.",
  "",
  "| Topic | Briefings | Newest |",
  "| --- | ---: | --- |",
  ...pages.map(({ topic, rows }) => `| [${topic.name}](${topic.slug}.md) | ${rows.length.toLocaleString("en-US")} | ${rows.find((r) => r.date)?.date || ""} |`),
  "",
].join("\n");

// Two release headlines within three days are one story when most of the shorter one's words are in the other.
// Numbers and versions must match exactly ("GPT-6.2" and "GPT-6.3", "Fern 0.1" and "Fern 0.2" stay apart); a name
// only one headline carries ("...announced by Google" against "...announced, available today") does not keep two
// headlines about one launch apart.
const RELEASE_FORMS = new Set(["release", "released", "releases", "releasing", "releas"]);
const storyWords = (title) => {
  const all = new Set();
  const names = new Set();
  const versions = new Set();
  const attributed = new Set();
  const parts = String(title).split(/[^\p{L}\p{N}.-]+/u);
  for (let i = 0; i < parts.length; i += 1) {
    const raw = parts[i];
    let w = raw.replace(/^[.-]+|[.-]+$/g, "").toLowerCase();
    if (w.length < 3 && !/\d/.test(w)) continue;
    // "release" and "released" are the same word: the generic stemmer leaves the first one alone.
    if (RELEASE_FORMS.has(w)) w = "releas";
    else if (w.length > 4 && !/\d/.test(w)) w = w.replace(/(ing|ed|es|s)$/, "");
    all.add(w);
    if (/^\p{Lu}/u.test(raw) || /\d/.test(w)) names.add(w);
    // "...announced by Google": who it came from is attribution, not what the headline is about.
    if (i > 0 && /^(by|via|from)$/i.test(parts[i - 1])) attributed.add(w);
  }
  // "Opus 5.6", "GPT-6.2 Sol", "Gemini 4 Carbon": a capitalised name, its version and any name after it. Two headlines that share
  // one are the same launch however the rest of the words differ. Only the headline's subject counts (the names it
  // opens with, up to the first lower-case word but "and"), so "...release with Mistral Large 4" is not that launch.
  const subject = [];
  for (const t of String(title).split(/\s+/)) {
    if (/^\p{Ll}/u.test(t) && t !== "and") break;
    subject.push(t);
  }
  for (const m of subject.join(" ").matchAll(/(\p{Lu}[\p{L}\p{N}]*)(?:\s+v?|-)(\d+(?:\.\d+)*)((?:\s+\p{Lu}[\p{L}\p{N}-]*)*)/gu)) {
    versions.add(`${m[1]} ${m[2]}${m[3]}`.toLowerCase().replace(/\s+/g, " "));
  }
  // "Gemini Helium launch", "Gemini Helium model rolls out": a headline that opens with a name of two or more
  // capitalised words and then the launch itself is that product's launch, version number or not.
  const launch = String(title).match(/^((?:\p{Lu}[\p{L}\p{N}-]*\s+){1,4}\p{Lu}[\p{L}\p{N}-]*)\s+(?:(?:model|app)\s+)?(?:launch|launches|launched|release|released|releases|rolls out|is out|is live|goes live)\b/u);
  if (launch) versions.add(launch[1].toLowerCase().replace(/\s+/g, " "));
  return { all, names, versions, attributed };
};
const sameStory = (a, b) => {
  if (Math.abs(Date.parse(a.date) - Date.parse(b.date)) > 3 * 24 * 3600 * 1000) return false;
  // The same versioned name within a few days is the same release.
  if ([...a.words.versions].some((v) => b.words.versions.has(v))) return true;
  const [small, big] = [a.words, b.words].sort((x, y) => x.all.size - y.all.size);
  if (small.all.size < 3) return false;
  const shared = [...small.all].filter((w) => big.all.has(w));
  // Every name in the shorter headline must be in the other, except the one it credits ("by Google"): that is
  // attribution, not a different product. A name it does not credit keeps them apart ("Claude Code"/"Claude Cowork").
  // A credit only stands in when the other headline credits nobody else ("by OpenAI" against "by Google" stays apart).
  const creditsOther = [...big.attributed].some((w) => !small.all.has(w));
  return shared.length >= 0.6 * small.all.size && [...small.names].every((w) => big.all.has(w) || (small.attributed.has(w) && !creditsOther));
};
const oneLinePerStory = (rows, max) => {
  const kept = [];
  for (const r of rows) {
    const entry = { ...r, words: storyWords(r.title) };
    // Rows come newest first: an older row of a kept story replaces it, so a release is listed on the day it shipped.
    const at = kept.findIndex((k) => sameStory(entry, k));
    if (at === -1) kept.push(entry);
    else if (entry.date < kept[at].date) kept[at] = entry;
    if (kept.length >= max) break;
  }
  return kept;
};

const timelinePage = (entries) => {
  const out = [
    "# AI release timeline",
    "",
    `Model and product releases by the companies in [topics](topics/README.md), newest first: the latest ${entries.length}, each linked to its briefing.`,
    "",
  ];
  let month = "";
  for (const r of entries) {
    const [y, m, d] = r.date.split("-");
    const heading = `${MONTHS[Number(m) - 1]} ${y}`;
    if (heading !== month) {
      if (month) out.push("");
      out.push(`## ${heading}`, "");
      month = heading;
    }
    out.push(`- **${MONTHS[Number(m) - 1].slice(0, 3)} ${Number(d)}** · [${cell(r.title)}](${link(r)}) <sub>${cell(r.category)}</sub>`);
  }
  return `${out.join("\n")}\n`;
};

// The same topics and timeline as data for the blog: { topics: [{ slug, name, about, count, newest, items }], timeline: items },
// an item being { date, title, category, briefing } (briefing: its digest link on GitHub).
const topicsData = (pages, timeline) => {
  const item = (r) => ({ date: r.date || "", title: r.title, category: r.category, briefing: link(r) });
  return {
    topics: pages.map(({ topic, rows }) => ({
      slug: topic.slug,
      name: topic.name,
      about: topic.about,
      count: rows.length,
      newest: rows.find((r) => r.date)?.date || "",
      items: rows.slice(0, PER_TOPIC).map(item),
    })),
    timeline: timeline.map(item),
  };
};

// Every page as [{ path, content }] for the corpus.
const buildPages = (rows, topics = TOPICS) => {
  const sorted = newestFirst(rows);
  const leads = sorted.map(lead);
  const pages = topics.map((topic) => ({ topic, rows: sorted.filter((_, i) => matches(topic, leads[i])) }));
  const timeline = oneLinePerStory(sorted.filter((r) => r.date && isRelease(r, topics)), TIMELINE_MAX);
  const signals = computeSignals(rows);
  const signalsJson = `${JSON.stringify(signals, null, 2)}
`;
  const historyJson = `${JSON.stringify(signalsHistory(rows), null, 2)}
`;
  return [
    { path: "SIGNALS.md", content: signalsMarkdown(signals) },
    { path: "signals/signals.json", content: signalsJson },
    { path: "blog/lib/signals.json", content: signalsJson },
    { path: "signals/history.json", content: historyJson },
    { path: "blog/lib/signals-history.json", content: historyJson },
    ...pages.map(({ topic, rows: hits }) => ({ path: `topics/${topic.slug}.md`, content: topicPage(topic, hits) })),
    { path: "topics/README.md", content: indexPage(pages) },
    { path: "TIMELINE.md", content: timelinePage(timeline) },
    { path: "blog/lib/topics.json", content: `${JSON.stringify(topicsData(pages, timeline), null, 2)}\n` },
  ];
};

// The tar's text files by repo path (without GitHub's "<owner>-<repo>-<sha>/" prefix).
const tarTexts = (tar, wanted) => {
  const out = new Map();
  for (const { path: p, data } of hf.tarFiles(tar)) {
    const rel = p.slice(p.indexOf("/") + 1);
    if (wanted.has(rel)) out.set(rel, data.toString("utf8"));
  }
  return out;
};

// Tests replace these.
const steps = {
  branch: (owner, repo) => require("./github").workBranch(owner, repo),
  downloadTar: (ref) => hf._steps.downloadTar(ref),
  commit: (owner, repo, files, message) => require("./github").commitFiles(owner, repo, files, message),
};

/**
 * The daily build: { skipped: why } when off, already built today or stopping, else { built: true, files, changed }.
 * Throws on a failure (the caller logs it); the day is only recorded after the commit, so a failure retries next run.
 */
const runKbTopics = async ({ shouldStop = () => false, now = new Date() } = {}) => {
  if (!config.kbTopics.enabled) return { skipped: "disabled" };
  const today = now.toLocaleDateString("en-CA");
  if (readState().builtOn === today) return { skipped: "not due" };
  if (shouldStop()) return { skipped: "stopping" };

  const { owner, repo } = config.github;
  const branch = await steps.branch(owner, repo);
  const tar = await steps.downloadTar(branch);
  const rows = hf.parseTar(tar);
  if (!rows.length) throw new Error("the repository holds no briefings");
  const files = buildPages(rows);
  const current = tarTexts(tar, new Set(files.map((f) => f.path)));
  const changed = files.filter((f) => current.get(f.path) !== f.content);
  if (shouldStop()) return { skipped: "stopping" };
  if (changed.length) await steps.commit(owner, repo, changed, `🗂️ Topics, timeline and signals: ${changed.length} page(s) refreshed from ${rows.length} briefings`);
  writeState({ builtOn: today, rows: rows.length, changed: changed.length });
  logger.info(`KB topics: ${changed.length} of ${files.length} page(s) changed (${rows.length} briefings).`);
  return { built: true, files: files.length, changed: changed.length };
};

module.exports = { runKbTopics, buildPages, isRelease, newestFirst, RELEASE_RE, sameStory, storyWords, _steps: steps };
