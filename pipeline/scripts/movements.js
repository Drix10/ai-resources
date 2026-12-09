/**
 * movements.js — the "what's accelerating" layer (P0 prototype + P2 engine).
 *
 * Deterministic only: clusters, velocity and stages are computed from counts,
 * never written by a model. Titles are extractive (most-shared title stems).
 * One briefing = one vote; VALUE/engagement are publish filters, never weights.
 */
const fs = require("fs");
const path = require("path");

const DAY = 24 * 3600 * 1000;
// P0 uses gated-era data only (quality gates + source links started mid-2026).
const GATED_ERA_START = "2026-06-01";
// A movement needs substance across time and sources, not one viral day.
const MIN_BRIEFINGS = 3;
const MIN_DAYS_SPREAD = 3;
const MIN_SOURCES = 2; // independent witnesses: post authors (P1) or digest files/URLs (backfill)
// A cluster key must hang on a genuinely rare subject: the rarest stem may occur in at most
// this share of the corpus. Without it, generic frames ("reaches N GitHub stars") glue unrelated stories.
// A stem this common is background vocabulary, not a subject. The cap is a
// share (a subject in >5% of ALL briefings is the weather, not a movement)
// with an absolute floor so small corpora still form pairs at all.
const MAX_KEY_DF_SHARE = 0.05;
const MAX_KEY_DF_FLOOR = 10;
const WINDOW_DAYS = 7;
// Counts are small (3-8 briefings), so z-scores are fake precision.
// Acceleration is a ladder: three consecutive windows, each hotter than the last.

// Announcement-frame stems: recurring story types (a milestone, a launch, a raise),
// not subjects. A cluster key made ONLY of these glues unrelated stories
// ("reaches N GitHub stars" across three different projects) and is dropped.
const FRAME_STEMS = new Set("star stars reach reaches launch launches raise raises rais announc annou unveil unveils close closes beat beats hits hit tops top model models new first best".split(" "));

const STOP = new Set(
  "about which would could should there their have been were with from that this these those than then while also just like more most other into over under using thing things point claim words really very does doing done makes made many much such every each they them your youre its are was were been have has will shall may might must could would shall does did our their than than what when where which whose why than than new first last best top over under with from will gets getting makes made takes take sees see shows show announces announced launches launch reports report says state states after before during between while across per via amid among within without within latest".split(" ")
);

const stemOf = (w) => {
  const raw = String(w || "");
  const s = raw.replace(/[^a-zA-Z0-9]/g, "");
  if (!s || STOP.has(s.toLowerCase())) return "";
  // Model names and versions are the subjects that matter most (GPT, o3, v2):
  // keep short tokens with a letter that carry a digit or are all-uppercase.
  // Pure numbers are values, never subjects ("280" must not link benchmarks).
  const lower = s.toLowerCase();
  const hasLetter = /[a-zA-Z]/.test(s);
  const keep = (lower.length >= 4 && hasLetter) || (hasLetter && (/\d/.test(s) || (/^[A-Z]{2,}$/.test(s) && s.length >= 2)));
  if (!keep) return "";
  return lower.slice(0, 5);
};

const headlineStems = (headline) =>
  [...new Set(String(headline || "").normalize("NFKC").split(/[\s\-–—/()[\],.;:!?"""']+/).map(stemOf).filter(Boolean))];

/**
 * Rows in: [{ headline, date: "YYYY-MM-DD", category, articleId?, url? }].
 * Rows out: same + { stems, key }.
 * Key = the two rarest stems (document frequency), so a cluster is a shared
 * rare subject, not a shared common word. Deterministic.
 */
function keyRows(rows) {
  const df = new Map();
  const withStems = rows.map((r) => ({ ...r, stems: headlineStems(r.headline) }));
  for (const r of withStems) for (const s of r.stems) df.set(s, (df.get(s) || 0) + 1);
  const n = Math.max(1, withStems.length);
  const maxDf = Math.max(MAX_KEY_DF_FLOOR, MAX_KEY_DF_SHARE * n);
  // A pair is a subject link when both stems are rare and at least one is not
  // an announcement frame ("vercel+gateway" links; "reaches+stars" does not).
  const pairOk = (a, b) => df.get(a) <= maxDf && df.get(b) <= maxDf && (!FRAME_STEMS.has(a) || !FRAME_STEMS.has(b));
  for (const r of withStems) {
    const pairs = [];
    for (let i = 0; i < r.stems.length; i++)
      for (let j = i + 1; j < r.stems.length; j++) {
        const [a, b] = [r.stems[i], r.stems[j]].sort();
        if (pairOk(a, b)) pairs.push(`${a}+${b}`);
      }
    r.pairs = pairs;
    r.key = pairs.slice().sort((a, b) => (df.get(a.split("+")[0]) + df.get(a.split("+")[1])) - (df.get(b.split("+")[0]) + df.get(b.split("+")[1])) || (a < b ? -1 : 1))[0] || "(none)";
  }
  return withStems;
}

const dayOf = (iso) => String(iso || "").slice(0, 10);

function clusterRows(keyed) {
  // Union-find on shared subject pairs, then a modal-pair filter: single-link
  // chaining ("Elon Musk" + "Boost Mobile" + "20x boost" via weak shared pairs)
  // builds grab-bags, so a cluster keeps only rows containing its most-shared
  // pair; leftovers get one re-home attempt, then are dropped as noise.
  const parent = new Map();
  const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)));
  const union = (a, b) => parent.set(find(a), find(b));
  keyed.forEach((r, i) => parent.set(i, i));
  const byPair = new Map();
  keyed.forEach((r, i) => {
    for (const p of r.pairs || []) {
      if (!byPair.has(p)) byPair.set(p, []);
      byPair.get(p).push(i);
    }
  });
  for (const members of byPair.values()) for (let i = 1; i < members.length; i++) union(members[0], members[i]);
  const groups = new Map();
  keyed.forEach((r, i) => {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(r);
  });
  const modalPair = (members) => {
    const freq = new Map();
    for (const r of members) for (const p of r.pairs || []) freq.set(p, (freq.get(p) || 0) + 1);
    return [...freq.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0];
  };
  const kept = [];
  const homeless = [];
  for (const members of groups.values()) {
    if (members.length < MIN_BRIEFINGS) continue;
    const modal = modalPair(members);
    const core = members.filter((r) => (r.pairs || []).includes(modal));
    homeless.push(...members.filter((r) => !(r.pairs || []).includes(modal)));
    if (core.length >= MIN_BRIEFINGS) kept.push(core);
    else homeless.push(...core);
  }
  // One re-home attempt for strays, then noise is noise.
  for (const r of homeless) {
    const home = kept.find((members) => (r.pairs || []).some((p) => members.some((m) => (m.pairs || []).includes(p)) && modalPair(members) && (r.pairs || []).includes(modalPair(members))));
    if (home) home.push(r);
  }
  return kept.filter((g) => g.length >= MIN_BRIEFINGS);
}

/** Counts in three consecutive 7-day windows ending now. */
function windowCounts(cluster, nowMs) {
  const at = (r) => Date.parse(`${dayOf(r.date)}T00:00:00Z`);
  return [0, 1, 2].map((i) => {
    const from = nowMs - (3 - i) * WINDOW_DAYS * DAY;
    const to = from + WINDOW_DAYS * DAY;
    return cluster.filter((r) => {
      const t = at(r);
      return Number.isFinite(t) && t >= from && t < to;
    }).length;
  });
}

/**
 * Stage from acceleration, not level. A story hot for weeks at a constant
 * rate is popular-but-steady, correctly NOT rising. rising needs three
 * consecutive windows, each hotter, from a non-zero base; a 0->N explosion
 * caps at watch until a second window confirms it. Descriptive only.
 */
function stageFor(cluster, nowMs) {
  const [c0, c1, c2] = windowCounts(cluster, nowMs);
  const ladder = [c0, c1, c2];
  if (c2 >= 3 && c2 > c1 && c1 > c0 && c0 >= 1 && spreadDays(cluster) >= 5) return { stage: "rising", ladder };
  if (c2 >= 3 && c2 > c1) return { stage: "watch", ladder };
  return { stage: "steady", ladder };
}

/** Extractive title: the most-shared stems, in headline order of the lead item. */
function titleFor(cluster) {
  const freq = new Map();
  for (const r of cluster) for (const s of r.stems) freq.set(s, (freq.get(s) || 0) + 1);
  const lead = [...cluster].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const shared = lead.stems.filter((s) => freq.get(s) >= 2);
  const words = String(lead.headline).split(/\s+/).filter((w) => shared.includes(stemOf(w)));
  // Never collapse to one generic word: fall back to the full lead headline.
  const title = (words.length >= 2 ? words.slice(0, 8).join(" ") : lead.headline.slice(0, 90)).trim().replace(/[^\p{L}\p{N}]+$/u, "");
  return title || lead.headline.slice(0, 80);
}

function spreadDays(cluster) {
  return new Set(cluster.map((r) => dayOf(r.date))).size;
}

function distinctSources(cluster) {
  // A movement needs independent witnesses. Prefer post authors when known
  // (P1 rows); digest files or URLs otherwise (backfill). Headline text never
  // counts: two identical headlines are one story told twice, not two sources.
  return new Set(cluster.map((r) => r.authorHandle || r.articleId || r.url).filter(Boolean));
}

// Modal specificity: the cluster's name must hang on a genuinely specific
// subject. A pair of background-vocabulary stems ("tech+news" across 458 bot
// digests) is infrastructure volume, not a movement. Needs corpus scale to
// judge shares, so it only applies at n>=100; below that every cluster is
// hand-scale anyway.
const MODAL_MAX_DF_SHARE = 0.02;
function docFreq(rows) {
  const df = new Map();
  for (const r of rows) for (const s of new Set(headlineStems(r.headline))) df.set(s, (df.get(s) || 0) + 1);
  return df;
}
function modalIsSpecific(cluster, df, n) {
  if (n < 100) return true;
  const pairFreq = new Map();
  for (const r of cluster) for (const p of r.pairs || []) pairFreq.set(p, (pairFreq.get(p) || 0) + 1);
  const modal = [...pairFreq.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] || "";
  return modal.split("+").some((s) => (df.get(s) || 0) <= Math.max(2, MODAL_MAX_DF_SHARE * n));
}

// Verbatim-repeat bots (daily digests, weather alerts, word-of-the-day) re-issue
// near-identical headlines on schedule. Normalizing away digits and case
// exposes them: real topics argue in different words. Numbered modules
// (v1.2 vs v1.3) die here too — correctly, until distinct angles cover them.
// Needs a few rows to judge ratios, so clusters under 4 skip this check.
function isTemplateSeries(cluster) {
  if (cluster.length < 4) return false;
  const norm = (h) => String(h).toLowerCase().replace(/[0-9]+/g, "#").replace(/[^a-z#]/g, "");
  const distinct = new Set(cluster.map((r) => norm(r.headline))).size;
  return distinct / cluster.length < 0.5;
}

// One quality gate for live and peaked clusters alike: a peaked section full of
// template-series junk would be worse than none (expiredMovements used to skip
// every gate but spread). cheap pre-checks first, modal specificity last.
function qualifiedClusters(keyed, df, n) {
  return clusterRows(keyed).filter((c) =>
    spreadDays(c) >= MIN_DAYS_SPREAD &&
    distinctSources(c).size >= MIN_SOURCES &&
    !isTemplateSeries(c) &&
    modalIsSpecific(c, df, n)
  );
}

function computeMovements(rows, { now = null } = {}) {
  const gated = rows.filter((r) => dayOf(r.date) >= GATED_ERA_START);
  const nowMs = now ? Date.parse(now) : Math.max(...gated.map((r) => Date.parse(`${dayOf(r.date)}T00:00:00Z`)));
  const keyed = keyRows(gated);
  const df = docFreq(gated);
  const clusters = qualifiedClusters(keyed, df, gated.length);
  const out = [];
  for (const cluster of clusters) {
    const cat = cluster[0].category;
    const sameCat = cluster.every((r) => r.category === cat);
    const { stage, ladder } = stageFor(cluster, nowMs);
    const latest = [...cluster].map((r) => dayOf(r.date)).sort().pop();
    const expired = nowMs - Date.parse(`${latest}T00:00:00Z`) > 28 * DAY;
    // Movement id = the member rows' most-shared subject pair (deterministic).
    const pairFreq = new Map();
    for (const r of cluster) for (const p of r.pairs || []) pairFreq.set(p, (pairFreq.get(p) || 0) + 1);
    const key = [...pairFreq.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] || "(none)";
    out.push({
      key,
      title: titleFor(cluster),
      category: sameCat ? cat : "cross-category",
      stage,
      ladder,
      briefings: cluster.length,
      days: spreadDays(cluster),
      latest,
      expired,
      samples: [...cluster]
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 3)
        .map((r) => ({ headline: r.headline, date: dayOf(r.date), category: r.category, url: r.url || "" })),
    });
  }
  return out
    .filter((m) => !m.expired && (m.stage === "rising" || m.stage === "watch"))
    .sort((a, b) => (b.stage === "rising") - (a.stage === "rising") || b.briefings - a.briefings);
}

function expiredMovements(rows, { now = null } = {}) {
  const gated = rows.filter((r) => dayOf(r.date) >= GATED_ERA_START);
  const nowMs = now ? Date.parse(now) : Math.max(...gated.map((r) => Date.parse(`${dayOf(r.date)}T00:00:00Z`)));
  const keyed = keyRows(gated);
  const df = docFreq(gated);
  return qualifiedClusters(keyed, df, gated.length)
    .map((cluster) => ({ title: titleFor(cluster), latest: [...cluster].map((r) => dayOf(r.date)).sort().pop(), briefings: cluster.length }))
    .filter((m) => nowMs - Date.parse(`${m.latest}T00:00:00Z`) > 28 * DAY)
    .sort((a, b) => (a.latest < b.latest ? 1 : -1));
}

/**
 * One persisted signal row per published briefing (P1). Append-only JSONL;
 * fields are additive across versions, never renamed. Counts-only downstream:
 * VALUE/engagement are publish filters, never weights.
 */
function signalRow({ date, category, headline, claimKeys = [], ageHours = null, url = "", authorHandle = "" }) {
  const h = String(headline || "").trim().slice(0, 200);
  if (!h) return null;
  const row = { date, category, headline: h, topicStems: headlineStems(h), claimKeys, ageHours, url };
  // Author first: distinct post authors are what make a cluster independent witnesses.
  if (authorHandle) row.authorHandle = String(authorHandle).slice(0, 80);
  return row;
}


// ---------------------------------------------------------------------------
// P2: rendering + weekly runner.
// ---------------------------------------------------------------------------

const MOVEMENTS_STATE_DAYS = 7; // recomputed at most weekly
const MOVEMENTS_MAX = 20; // rising + watch shown; the rest is noise until it accelerates

const escMd = (s) => String(s || "").replace(/[[\]]/g, "").replace(/</g, "&lt;").replace(/\|/g, "\|");

function sampleLine(s) {
  const label = `${s.date} — ${escMd(s.headline)}`;
  return s.url ? `- ${label} ([source](${s.url}))` : `- ${label}`;
}

function renderMovementsMd(movements, expired, { builtOn = "", rows = 0 } = {}) {
  const rising = movements.filter((m) => m.stage === "rising").slice(0, MOVEMENTS_MAX);
  const watch = movements.filter((m) => m.stage !== "rising").slice(0, MOVEMENTS_MAX - rising.length);
  const lines = [
    "# What's accelerating in AI",
    "",
    `<sub>Computed ${builtOn || "recently"} from ${rows} dated briefings. Trajectories, not predictions: a movement is 3+ briefings from 2+ sources whose weekly counts climb three weeks running. Titles are the briefings' own shared words; every item links its source. See [Method](#method).</sub>`,
    "",
  ];
  if (!rising.length && !watch.length) {
    lines.push("_No movement is accelerating right now. The baseline keeps accruing; check back after the next runs._", "");
  }
  if (rising.length) {
    lines.push("## Rising", "");
    for (const m of rising) {
      lines.push(`### ${escMd(m.title)}`, "", `<sub>${escMd(m.category)} · ${m.briefings} briefings over ${m.days} days · latest ${m.latest} · ${m.ladder.join(" → ")} briefings/week</sub>`, "");
      for (const s of m.samples) lines.push(sampleLine(s));
      lines.push("");
    }
  }
  if (watch.length) {
    lines.push("## Watch", "", "_One hot week: needs a second to confirm._", "");
    for (const m of watch) {
      lines.push(`### ${escMd(m.title)}`, "", `<sub>${escMd(m.category)} · ${m.briefings} briefings over ${m.days} days · latest ${m.latest} · ${m.ladder.join(" → ")} briefings/week</sub>`, "");
      for (const s of m.samples) lines.push(sampleLine(s));
      lines.push("");
    }
  }
  if (expired.length) {
    lines.push("## Peaked", "");
    for (const m of expired.slice(0, 30)) lines.push(`- ${escMd(m.title)} — peaked ${m.latest} (${m.briefings} briefings)`);
    lines.push("");
  }
  lines.push(
    "## Method",
    "",
    "- One briefing = one vote. VALUE scores and engagement are publish filters, never weights.",
    "- A cluster shares a rare subject pair; generic frames (launches, raises, star milestones) can never form one.",
    "- Rising = three consecutive weeks, each hotter, from a non-zero base, spread over 5+ days. A 0→N explosion caps at watch.",
    "- Template series (daily digests, weather alerts) and single-day bursts never rank.",
    "- Scores are computed from counts only. Nothing here is written by a model and nothing is a forecast.",
    ""
  );
  return lines.join("\n");
}

const dedupeRows = (backfill, ship) => {
  const seen = new Set();
  const out = [];
  for (const r of [...ship, ...backfill]) {
    const k = `${r.date}|${r.category}|${String(r.headline).toLowerCase()}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
};

const defaultSteps = {
  readState: (statePath) => {
    try { return JSON.parse(fs.readFileSync(statePath, "utf8")) || {}; } catch { return {}; }
  },
  writeState: (statePath, state) => {
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
  },
  // Ship-era rows: the P1 JSONL. Missing file = no ship-era data yet, not an error.
  readSignals: (signalsPath) => {
    try {
      return String(fs.readFileSync(signalsPath, "utf8")).split("\n").filter(Boolean).map((l) => JSON.parse(l));
    } catch { return []; }
  },
  // Backfill: gated-era headlines from the blog index (digest URL as the sample link).
  readBackfill: (indexPath) => {
    try {
      const { articles } = JSON.parse(fs.readFileSync(indexPath, "utf8"));
      const rows = [];
      for (const a of articles || []) for (const h of a.items || []) {
        rows.push({ headline: h, date: a.date, category: a.category, articleId: a.slug, url: a.canonicalUrl || "" });
      }
      return rows;
    } catch { return []; }
  },
  commit: (owner, repo, files, message) => require("../src/services/github").commitFiles(owner, repo, files, message),
};

/**
 * Weekly movements refresh. Non-fatal by contract (cron logs and continues).
 * Steps are injectable for tests; paths resolve here so tests can point at temp dirs.
 */
async function runMovements({ shouldStop = () => false, now = new Date(), steps = defaultSteps, paths = {} } = {}) {
  const root = paths.root || path.join(__dirname, "..");
  const statePath = paths.state || path.join(root, "data", "movements.json");
  const signalsPath = paths.signals || path.join(root, "data", "signals.jsonl");
  const indexPath = paths.index || path.join(require("../src/utils/helpers").blogDir(), "lib", "articles-index.json");
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);
  const state = steps.readState(statePath);
  if (state.builtOn && nowMs - Date.parse(`${state.builtOn}T00:00:00Z`) < MOVEMENTS_STATE_DAYS * DAY && !process.env.MOVEMENTS_FORCE) {
    return { ran: false, reason: `built ${state.builtOn}, inside ${MOVEMENTS_STATE_DAYS}d` };
  }
  if (shouldStop()) return { ran: false, reason: "stopping" };
  const config = require("../config");
  const rows = dedupeRows(steps.readBackfill(indexPath), steps.readSignals(signalsPath));
  if (!rows.length) return { ran: false, reason: "no rows" };
  const asOf = new Date(nowMs).toISOString().slice(0, 10);
  const movements = computeMovements(rows, { now: asOf });
  const expired = expiredMovements(rows, { now: asOf });
  // The signature covers peaked too: an expired-only change still republishes,
  // or the Peaked section would go stale until a live movement shifts.
  const expiredKey = expired.map((m) => `${m.title}@${m.latest}`).join(",");
  const signature = movements.map((m) => `${m.key}:${m.stage}`).join("|") + "#" + expiredKey;
  // An unchanged corpus commits nothing — including an unchanged empty state:
  // the first run creates the file (state.signature starts undefined), later
  // identical runs skip, so a quiet month costs no commit noise.
  if (signature === state.signature) {
    steps.writeState(statePath, { ...state, builtOn: asOf });
    return { ran: true, changed: false, movements: movements.length };
  }
  const md = renderMovementsMd(movements, expired, { builtOn: asOf, rows: rows.length });
  const json = JSON.stringify({ builtOn: asOf, windowDays: WINDOW_DAYS, movements }, null, 2);
  await steps.commit(config.github.owner, config.github.repo, [
    { path: "MOVEMENTS.md", content: md },
    { path: "signals/movements.json", content: json },
  ], `📈 Movements: ${movements.length} accelerating topic(s) from ${rows.length} briefings`);
  steps.writeState(statePath, { builtOn: asOf, signature, movements: movements.length });
  return { ran: true, changed: true, movements: movements.length, md, json };
}

module.exports = {
  computeMovements,
  expiredMovements,
  headlineStems,
  keyRows,
  clusterRows,
  qualifiedClusters,
  distinctSources,
  windowCounts,
  stageFor,
  titleFor,
  docFreq,
  modalIsSpecific,
  signalRow,
  renderMovementsMd,
  dedupeRows,
  runMovements,
  GATED_ERA_START,
  MIN_BRIEFINGS,
  MIN_SOURCES,
};
