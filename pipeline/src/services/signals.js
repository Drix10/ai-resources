/**
 * signals.js: what is accelerating in AI, from the briefings themselves.
 *
 * Input: the dataset rows of every digest (hfDataset.parseTar), each with its post's date and source URLs.
 * A story is one source post (rows sharing it are one story). A name is a capitalised or versioned word in a
 * headline ("Nano", "DeepMind", "GPT-6.2"); it is shown as the fullest name it appears in ("Nano Banana").
 * For each name: stories this week against what its share of the eight weeks before predicts, so a quiet
 * week (fewer runs) does not look like a fall and a busy one does not look like a rise.
 *
 * - rising: a name covered well above its usual share (the higher of the last eight weeks and all earlier history)
 *   and more than in any recent week, from 2+ accounts on 2+ days. New: barely seen before, from 3+ accounts.
 * - mostCovered: the names with the most stories this week, leaving out any name already rising (it is listed there).
 * Counts only; nothing is written by a model. Recomputed with every build, so it never goes stale.
 */

const DAY = 24 * 3600 * 1000;
const WEEKS = 9; // this week + eight for the baseline
const SHOWN_WEEKS = 4; // the weekly counts published with a signal
const MAX_RISING = 20;
const MAX_TOP = 10;
const MIN_STORIES = 4;
const MIN_COVERED = 5; // most covered: below this the list is one-off noise
const MIN_STORIES_PLAIN = 6; // for a lone ordinary word ("Builder", "Paper"): one the headlines also write in lower case
const SAMPLES = 5;

// Capitalised words that are not subjects.
const GENERIC = new Set(
  ("january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec " +
    "monday tuesday wednesday thursday friday saturday sunday today week day days year new the a an and or of in on for to with from by at " +
    "as is are how why what this that its it ai api apis ceo cto us uk eu llm llms gpu gpus ml vr ar xr sdk app apps agi tts usd ui ux " +
    "release releases notes update updates launch launches part live free open beta pro plus max mini new day v1 v2 v3 q1 q2 q3 q4 " +
    "first top best video videos model models tool tools agent agents data research report am pm et est pst utc gmt").split(" "),
);

const statusOf = (url) => /(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)/i.exec(String(url || ""));
const dayOf = (s) => String(s || "").slice(0, 10);
const briefingLink = (r) => `${r.github_url}${r.anchor ? `#${r.anchor}` : ""}`;
// Use the same code-unit ordering on every machine, regardless of locale.
const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
const daysBetween = (a, b) => Math.round((Date.parse(`${dayOf(a)}T00:00:00Z`) - Date.parse(`${dayOf(b)}T00:00:00Z`)) / DAY);

// Headline words with their outer punctuation and possessive removed.
const words = (title) =>
  String(title || "")
    .normalize("NFKC")
    .split(/[\s–—|/]+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}+#]+$/gu, "").replace(/['’]s$/u, ""))
    .filter(Boolean);

const looksNamed = (w) => /^\p{Lu}/u.test(w) || /\p{L}.*\d|\d.*\p{L}/u.test(w) || /\p{Ll}\p{Lu}/u.test(w);
const strongName = (w) => /\p{L}.*\d|\d.*\p{L}/u.test(w) || /\p{Ll}\p{Lu}/u.test(w) || /^\p{Lu}{2,}$/u.test(w);
const keyOf = (w) => w.toLowerCase();
const generic = (w) => GENERIC.has(keyOf(w)) || /^\d[\d.,%$kmbx]*$/i.test(w) || /^\d+[dkp]$/i.test(w) || w.length < 2;

// How the corpus writes each word. A name is written capitalised; a word the headlines also write in lower case
// is an ordinary word in a Title Case headline ("Builder", "Press"). `mid`: capitalised other than at a
// headline's start, so a name still counts when it opens one (sentence case capitalises every first word).
function vocabulary(rows) {
  const cap = new Map();
  const lower = new Map();
  for (const r of rows) words(r.title).forEach((w, i) => {
    const k = keyOf(w);
    // "xAI" and "gpt-6" start in lower case but are names, not evidence of an ordinary word.
    if (/^\p{Ll}/u.test(w) && !strongName(w)) lower.set(k, (lower.get(k) || 0) + 1);
    else if (i > 0 && looksNamed(w)) cap.set(k, (cap.get(k) || 0) + 1);
  });
  const common = (k) => (lower.get(k) || 0) >= 3 && (lower.get(k) || 0) * 2 >= (cap.get(k) || 0);
  return { mid: new Set([...cap.keys()].filter((k) => !common(k))), common, lowerUses: (k) => lower.get(k) || 0 };
}

// The name runs of one headline: consecutive name words, e.g. ["Google DeepMind"], ["Nano Banana", "Gemini"].
function nameRuns(title, { mid, common }) {
  const runs = [];
  let run = [];
  words(title).forEach((w, i) => {
    const named = looksNamed(w) && !generic(w) && !common(keyOf(w)) && (i > 0 || strongName(w) || mid.has(keyOf(w)));
    if (named) run.push(w);
    else if (run.length) { runs.push(run); run = []; }
  });
  if (run.length) runs.push(run);
  return runs.map((r) => r.slice(0, 4));
}

/**
 * Stories up to `asOf` (YYYY-MM-DD), one per source post, else per headline. `stories`: the last `WEEKS` weeks,
 * each { week (0 = oldest, WEEKS-1 = this week), date, title, category, handle, url, briefing, runs }.
 * `history`: the dated stories before them, as a count and the number naming each word.
 */
function recentStories(dated, asOf, vocab) {
  const seen = new Map(); // story id -> its recent story (or null before the window)
  const out = [];
  const history = { stories: 0, names: new Map() };
  const sorted = dated.sort((a, b) =>
    cmp(b.date, a.date) ||
    cmp(String(a.category || ""), String(b.category || "")) ||
    cmp(String(a.title || ""), String(b.title || "")) ||
    cmp(briefingLink(a), briefingLink(b))
  );
  for (const r of sorted) {
    const age = daysBetween(asOf, r.date);
    const post = (r.source_urls || []).map(statusOf).find(Boolean);
    const id = post ? `post:${post[2]}` : `title:${r.title.toLowerCase()}`;
    if (seen.has(id)) {
      // The same post briefed in another category: one story, in both categories.
      seen.get(id)?.categories.add(r.category);
      continue;
    }
    seen.set(id, null);
    if (age >= WEEKS * 7) {
      history.stories++;
      for (const k of new Set(nameRuns(r.title, vocab).flat().map(keyOf))) history.names.set(k, (history.names.get(k) || 0) + 1);
      continue;
    }
    const story = {
      week: WEEKS - 1 - Math.floor(age / 7),
      date: dayOf(r.date),
      title: r.title,
      category: r.category,
      categories: new Set([r.category]),
      handle: post ? post[1].toLowerCase() : "",
      url: post ? `https://${post[0]}` : (r.source_urls || [])[0] || "",
      briefing: briefingLink(r),
      runs: nameRuns(r.title, vocab),
    };
    seen.set(id, story);
    out.push(story);
  }
  return { stories: out, history };
}

// The day each row was published by. A dated row has its post's day. An undated one (no X post link) takes the day
// of the first dated digest at or after its own in its category (digests are numbered in order), so a later briefing
// never reaches an earlier week; with no dated digest after it, the archive's newest day.
function publishedDays(rows) {
  const newest = rows.reduce((d, r) => (r.date && dayOf(r.date) > d ? dayOf(r.date) : d), "");
  const digests = new Map(); // category -> Map(digest number -> newest dated day)
  for (const r of rows) {
    if (!r.date) continue;
    const m = digests.get(r.category) || digests.set(r.category, new Map()).get(r.category);
    const n = Number(r.digest_number) || 0;
    if (!(m.get(n) >= dayOf(r.date))) m.set(n, dayOf(r.date));
  }
  const numbers = new Map([...digests].map(([c, m]) => [c, [...m.keys()].sort((a, b) => a - b)]));
  return (r) => {
    if (r.date) return dayOf(r.date);
    const n = (numbers.get(r.category) || []).find((x) => x >= (Number(r.digest_number) || 0));
    return n === undefined ? newest : digests.get(r.category).get(n);
  };
}

/**
 * The signals as of `asOf` (default: the newest briefing's day, so an unchanged corpus gives the same output):
 * { asOf, stories, rising: [...], mostCovered: [...] }.
 * rising item: { name, stage: "new" | "rising", stories, expected, weeks: [4 counts, oldest first],
 *                accounts, categories, samples: [{ headline, date, category, url, briefing }] }.
 */
function computeSignals(rows, { asOf = rows.reduce((d, r) => (r.date && dayOf(r.date) > d ? dayOf(r.date) : d), "") } = {}) {
  // Learn names only from rows published by that day.
  const publishedBy = publishedDays(rows);
  const known = rows.filter((r) => publishedBy(r) <= asOf);
  const vocab = vocabulary(known);
  const { stories, history } = recentStories(known.filter((r) => r.date), asOf, vocab);
  const perWeek = Array(WEEKS).fill(0);
  for (const s of stories) perWeek[s.week]++;
  const thisWeek = perWeek[WEEKS - 1];
  const baseTotal = perWeek.slice(0, -1).reduce((a, b) => a + b, 0);

  // Name -> the stories mentioning it (a story counts once per name).
  const byName = new Map();
  stories.forEach((s, i) => {
    for (const k of new Set(s.runs.flat().map(keyOf))) {
      if (!byName.has(k)) byName.set(k, []);
      byName.get(k).push(i);
    }
  });

  const describe = (key, ids) => {
    const weeks = Array(WEEKS).fill(0);
    for (const i of ids) weeks[stories[i].week]++;
    const cur = ids.filter((i) => stories[i].week === WEEKS - 1);
    const prior = weeks.slice(0, -1).reduce((a, b) => a + b, 0);
    // What its usual share predicts for this week: the higher of the last eight weeks and all earlier history, so a
    // common word that happened to be quiet for two months ("Paper") does not read as new.
    const past = history.names.get(key) || 0;
    const expected = Math.max(baseTotal ? (prior / baseTotal) * thisWeek : 0, history.stories ? (past / history.stories) * thisWeek : 0);
    // Display name: the fullest run holding the word, as most often written this week, if more than half the
    // stories use it; else the word itself. Each story counts a form once. Samples that show the name come first.
    const forms = new Map();
    const words = new Map();
    for (const i of cur) {
      const own = { forms: new Set(), words: new Set() };
      for (const run of stories[i].runs) for (const w of run) if (keyOf(w) === key) { own.forms.add(run.join(" ")); own.words.add(w); }
      for (const f of own.forms) forms.set(f, (forms.get(f) || 0) + 1);
      for (const w of own.words) words.set(w, (words.get(w) || 0) + 1);
    }
    const top = (m) => [...m].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0] || [key, 0];
    const [form, uses] = top(forms);
    const name = uses * 2 > cur.length ? form : top(words)[0];
    const shows = (s) => s.title.toLowerCase().includes(name.toLowerCase());
    const curStories = cur.map((i) => stories[i]);
    const sampled = [...curStories.filter(shows), ...curStories.filter((s) => !shows(s))];
    const counts = new Map();
    for (const s of curStories) {
      for (const category of s.categories) counts.set(category, (counts.get(category) || 0) + 1);
    }
    return {
      key,
      name,
      ids: new Set(cur),
      stories: cur.length,
      expected: Math.round(expected * 10) / 10,
      weeks,
      prior,
      past,
      score: (cur.length - expected) / Math.sqrt(expected + 1),
      accounts: new Set(curStories.map((s) => s.handle).filter(Boolean)).size,
      days: new Set(curStories.map((s) => s.date)).size,
      categories: [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || cmp(a, b)),
      // Every story, in sample order. The published samples are picked in publish, once the
      // list order is known, so a later entry can skip headlines an earlier one already shows.
      samplePool: sampled.map((s) => ({ headline: s.title, date: s.date, category: s.category, url: s.url, briefing: s.briefing })),
    };
  };

  const candidates = [...byName]
    .map(([key, ids]) => describe(key, ids))
    .filter((c) => c.stories >= MIN_STORIES && c.accounts >= 2 && c.days >= 2)
    .filter((c) => c.name.includes(" ") || strongName(c.name) || !vocab.lowerUses(c.key) || c.stories >= MIN_STORIES_PLAIN);

  // "Nano" and "Banana" are one subject, and so are "Quest" and "Meta Quest": a candidate mostly inside a
  // stronger one's stories, or sharing a word of its name and a third of its stories, is dropped.
  const nameWords = (c) => new Set(c.name.toLowerCase().split(" "));
  const sameSubject = (c, k) => {
    const shared = [...c.ids].filter((i) => k.ids.has(i)).length / Math.min(c.ids.size, k.ids.size);
    return shared >= 0.6 || (shared >= 0.3 && [...nameWords(c)].some((w) => nameWords(k).has(w)));
  };
  const distinct = (list, rank) => {
    const kept = [];
    for (const c of [...list].sort(rank)) if (!kept.some((k) => sameSubject(c, k))) kept.push(c);
    return kept;
  };
  // Samples in list order: skip a headline an earlier entry already shows, as long as this
  // entry still has one of its own. A name left with none keeps its first sample.
  const shown = new Set();
  const publish = (c) => {
    const fresh = c.samplePool.filter((s) => !shown.has(s.headline));
    const samples = (fresh.length ? fresh : c.samplePool.slice(0, 1)).slice(0, SAMPLES);
    for (const s of samples) shown.add(s.headline);
    return { name: c.name, stage: c.stage, stories: c.stories, expected: c.expected, weeks: c.weeks.slice(-SHOWN_WEEKS), accounts: c.accounts, categories: c.categories, samples };
  };

  const rising = distinct(
    candidates
      .map((c) => ({ ...c, stage: c.prior <= 1 && c.past <= 2 ? "new" : "rising" }))
      .filter((c) => (c.stage === "new" && c.accounts >= 3) || (c.stories >= 2 * c.expected + 1 && c.score >= 2.5 && c.stories > Math.max(...c.weeks.slice(-SHOWN_WEEKS, -1)))),
    (a, b) => b.score - a.score,
  ).slice(0, MAX_RISING);
  // A name already rising is the same subject as its rising entry, so it is not repeated here.
  const mostCovered = distinct(
    candidates.filter((c) => c.stories >= MIN_COVERED && !rising.some((r) => sameSubject(c, r))),
    (a, b) => b.stories - a.stories || b.score - a.score,
  )
    .slice(0, MAX_TOP)
    .map(({ name, stories: n, weeks, categories }) => ({ name, stories: n, weeks: weeks.slice(-SHOWN_WEEKS), categories }));

  return {
    asOf,
    stories: thisWeek,
    rising: rising.map(publish),
    mostCovered,
  };
}

/**
 * The last `weeks` full weeks of signals (Monday to Sunday), newest first, each as it would have been published
 * that Sunday: the rows dated after a week's end are ignored, so an unchanged corpus gives the same history and
 * nothing is stored. Counting back from the newest day instead would move every week's date, and with it every id
 * in the weekly feed, on each run.
 * Compact: { asOf, stories, rising: [{ name, stage, stories, expected }], mostCovered: [{ name, stories }] }.
 */
function signalsHistory(rows, weeks = 12) {
  const newest = rows.reduce((d, r) => (r.date && dayOf(r.date) > d ? dayOf(r.date) : d), "");
  if (!newest) return [];
  const end = new Date(`${newest}T00:00:00Z`);
  const sunday = end.getTime() - (end.getUTCDay() || 7) * DAY; // a Sunday still being written is not over yet
  return Array.from({ length: weeks }, (_, i) => {
    const asOf = new Date(sunday - i * 7 * DAY).toISOString().slice(0, 10);
    const s = computeSignals(rows, { asOf });
    return {
      asOf,
      stories: s.stories,
      rising: s.rising.map(({ name, stage, stories, expected }) => ({ name, stage, stories, expected })),
      mostCovered: s.mostCovered.map(({ name, stories }) => ({ name, stories })),
    };
  });
}

const esc = (t) => String(t).replace(/[[\]|<>*_`]/g, "\\$&");
const weeksLine = (w) => `${w.join(" → ")} stories a week`;

// SIGNALS.md: the same data as signals/signals.json, for people reading the repository.
function signalsMarkdown(sig) {
  const out = [
    "# Signals: what is accelerating in AI",
    "",
    `<sub>Week to ${sig.asOf} · ${sig.stories.toLocaleString("en-US")} stories · counted from the briefings, not written by a model. JSON: [signals/signals.json](signals/signals.json) · page: [blogs.drix10.com/signals](https://blogs.drix10.com/signals). See [Method](#method).</sub>`,
    "",
    "## Rising",
    "",
  ];
  if (!sig.rising.length) out.push("_Nothing is covered well above its usual level this week._", "");
  for (const r of sig.rising) {
    out.push(
      `### ${esc(r.name)}${r.stage === "new" ? " · new" : ""}`,
      "",
      `<sub>${r.stories} stories this week (usual: ${r.expected}) · ${r.accounts} accounts · ${weeksLine(r.weeks)}</sub>`,
      "",
      ...r.samples.map((x) => `- ${x.date} · [${esc(x.headline)}](${x.briefing})${x.url ? ` · [post](${x.url})` : ""} <sub>${esc(x.category)}</sub>`),
      "",
    );
  }
  out.push(
    "## Most covered this week",
    "",
    "| Name | Stories | Last four weeks |",
    "| --- | ---: | --- |",
    ...sig.mostCovered.map((m) => `| ${esc(m.name)} | ${m.stories} | ${m.weeks.join(" → ")} |`),
    "",
    "## Method",
    "",
    "- A story is one source post: briefings of the same post in several categories count once.",
    "- A name is a capitalised or versioned word in a headline (Nano, DeepMind, GPT-6.2), shown as the fullest name it appears in.",
    "- Rising: this week's stories at least twice what the name's usual share predicts (the higher of the eight weeks before and all earlier history), and more than in any of the last three weeks, from 2+ accounts on 2+ days. New: barely seen before, from 3+ accounts. A lone ordinary word that headlines also write in lower case needs 6+ stories.",
    "- Most covered: the names with the most stories this week, 5 or more, leaving out names already rising.",
    "- Shares, not raw counts, so a quiet week of fewer runs does not read as a fall.",
    "- Counts only. Nothing here is written by a model and nothing is a forecast.",
    "",
  );
  return out.join("\n");
}

module.exports = { computeSignals, signalsHistory, signalsMarkdown, nameRuns, words, vocabulary, WEEKS };
