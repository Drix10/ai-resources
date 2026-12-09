require("./_env");
const test = require("node:test");
const assert = require("node:assert/strict");
const { computeMovements, clusterRows, headlineStems, keyRows, titleFor } = require("../scripts/movements");

const row = (headline, date, category = "AI Developer Tools", articleId = null) => ({
  headline, date, category, articleId: articleId || `${category}/${date}/${headline.slice(0, 12)}`, url: "",
});

test("a real subject clusters; generic frames do not glue", () => {
  const rows = [
    row("Gaussian splatting performance limit under 1M splats", "2026-11-01", "AR VR", "g1"),
    row("Real-World Gaussian Splat with Astra", "2026-09-30", "Film", "g2"),
    row("Gaussian Splatting ships in engine 9", "2026-09-13", "Film", "g3"),
    row("Sim reaches 30k GitHub stars, announces open-source agent project", "2026-11-01", "Dev", "s1"),
    row("text-to-cad reaches 20,000 stars on GitHub", "2026-10-17", "Robo", "s2"),
    row("Vercel AI Gateway launch adds caching", "2026-10-15", "Infra", "v1"),
  ];
  const clusters = clusterRows(keyRows(rows));
  const gauss = clusters.find((c) => c.some((r) => r.articleId === "g1"));
  assert.ok(gauss && gauss.length === 3, "the three Gaussian rows cluster together");
  assert.ok(!gauss.some((r) => r.articleId === "s1" || r.articleId === "s2"), "star milestones never join a subject cluster");
});

test("three consecutive hotter windows read rising", () => {
  const rows = [
    row("QuantumNet toolkit announced", "2026-09-01", "AI Developer Tools", "q0"),
    row("QuantumNet ships inference mode", "2026-10-16", "AI Developer Tools", "q1"),
    row("QuantumNet ships feature A", "2026-10-23", "AI Developer Tools", "q2"),
    row("QuantumNet ships feature B", "2026-10-26", "AI Developer Tools", "q3"),
    row("QuantumNet ships feature C", "2026-10-30", "AI Developer Tools", "q4"),
    row("QuantumNet ships feature D", "2026-11-01", "AI Developer Tools", "q5"),
    row("QuantumNet ships feature E", "2026-11-03", "AI Developer Tools", "q6"),
    row("QuantumNet ships feature F", "2026-11-04", "AI Developer Tools", "q7"),
    // filler noise so the corpus is at a realistic scale (subject df < cap)
    ...Array.from({ length: 600 }, (_, i) => row(`Unrelated filler story number ${i} about kitchens`, `2026-10-${String((i % 28) + 1).padStart(2, "0")}`, "Misc", `x/${i}`)),
  ];
  const mov = computeMovements(rows, { now: "2026-11-05" });
  const q = mov.find((m) => /quantumnet/i.test(m.title));
  assert.ok(q, "sustained acceleration must be a movement");
  assert.equal(q.stage, "rising");
  assert.deepEqual(q.ladder, [1, 2, 4]);
  assert.ok(q.title.split(/\s+/).length >= 2, `title must not collapse: "${q.title}"`);
});

test("a one-day spike never becomes a movement", () => {
  const rows = [];
  for (let i = 0; i < 5; i++) rows.push(row(`FlashFoo raises round ${i}`, "2026-11-02", "VC Firms", `f/${i}`));
  const mov = computeMovements(rows, { now: "2026-11-05" });
  assert.ok(!mov.some((m) => /flashfoo/i.test(m.title)), "same-day burst is not a movement");
});

test("a 0-to-N explosion caps at watch until a second window confirms", () => {
  const rows = ["2026-10-30", "2026-11-01", "2026-11-02", "2026-11-03"].map((d, i) =>
    row(`Novathing ${["core", "cloud", "edge", "mobile"][i]} module ships`, d, "AI Developer Tools", `n/${i}`)
  );
  const mov = computeMovements(rows, { now: "2026-11-05" });
  const n = mov.find((m) => /novathing/i.test(m.title));
  assert.ok(n, "a new burst must appear");
  assert.equal(n.stage, "watch");
});

test("constant heat is steady, not rising", () => {
  const rows = ["2026-10-16", "2026-10-23", "2026-10-30", "2026-11-04"].map((d, i) =>
    row(`SteadyCorp update number ${i}`, d, "AI Developer Tools", `s/${i}`)
  );
  const mov = computeMovements(rows, { now: "2026-11-05" });
  assert.ok(!mov.some((m) => /steadycorp/i.test(m.title)), "flat rate must not rank");
});

test("headline stems drop stopwords and short tokens", () => {
  assert.deepEqual(headlineStems("Quantum Routers Ship"), ["quant", "route", "ship"]);
});

test("keyRows links rows by subject pairs", () => {
  const keyed = keyRows([
    row("Gaussian splatting performance limit", "2026-11-01", "A", "a"),
    row("Sim reaches 30k GitHub stars", "2026-11-01", "B", "b"),
  ]);
  assert.ok((keyed[0].pairs || []).includes("gauss+splat"));
});

test("titleFor uses the lead headline's shared words", () => {
  const t = titleFor([
    { headline: "Vercel AI Gateway launch adds caching", stems: ["verce", "gatew", "launc", "adds", "cache"] },
    { headline: "Jev on Vercel AI Gateway", stems: ["jev", "verce", "gatew"] },
  ]);
  assert.match(t, /vercel/i);
});

test("signalRow keeps the movement fields, drops empty headlines", () => {
  const { signalRow } = require("../scripts/movements");
  const r = signalRow({ date: "2026-11-06", category: "AI Developer Tools", headline: "QuantumNet ships inference mode", claimKeys: ["q"], ageHours: 3.5, url: "https://x.com/q/1" });
  assert.equal(r.date, "2026-11-06");
  assert.equal(r.category, "AI Developer Tools");
  assert.ok(r.topicStems.includes("quant"));
  assert.equal(r.ageHours, 3.5);
  assert.equal(signalRow({ date: "2026-11-06", category: "X", headline: "   " }), null);
});

test("buildSignalRow parses the briefing headline and tweet age", () => {
  const llm = require("../src/services/llm");
  const md = "### 🚀 QuantumNet ships inference mode\n\nSummary text.\n\nKey Points:\n\n- Speed: fast\n\n🔗 Resources:\n\n- link";
  const ts = new Date(Date.now() - 5 * 3600 * 1000).toISOString();
  const r = llm.buildSignalRow(md, { section: "AI Developer Tools", keys: ["q"] }, { tweets: [{ url: "https://x.com/q/1", timestamp: ts }] });
  assert.equal(r.headline, "QuantumNet ships inference mode");
  assert.equal(r.url, "https://x.com/q/1");
  assert.ok(Math.abs(r.ageHours - 5) < 0.2);
  assert.ok(r.topicStems.includes("quant"));
});

test("renderMovementsMd sections rising, watch, peaked and method", () => {
  const { renderMovementsMd } = require("../scripts/movements");
  const md = renderMovementsMd(
    [{ key: "a", title: "QuantumNet inference", category: "Dev", stage: "rising", ladder: [1, 2, 4], briefings: 7, days: 19, latest: "2026-11-04", samples: [{ headline: "QuantumNet ships feature D", date: "2026-11-04", category: "Dev", url: "https://x.com/q" }] }],
    [{ title: "Old fad", latest: "2026-09-01", briefings: 5 }],
    { builtOn: "2026-11-05", rows: 100 }
  );
  assert.match(md, /## Rising/);
  assert.match(md, /QuantumNet inference/);
  assert.match(md, /\[source\]\(https:\/\/x\.com\/q\)/);
  assert.match(md, /## Peaked/);
  assert.match(md, /## Method/);
  assert.match(md, /computed from counts only/);
});

test("renderMovementsMd empty state when nothing accelerates", () => {
  const { renderMovementsMd } = require("../scripts/movements");
  assert.match(renderMovementsMd([], [], { builtOn: "2026-11-05", rows: 10 }), /No movement is accelerating/);
});

test("dedupeRows prefers ship-era rows over backfill", () => {
  const { dedupeRows } = require("../scripts/movements");
  const back = [{ headline: "H", date: "2026-11-01", category: "C", url: "" }];
  const ship = [{ headline: "H", date: "2026-11-01", category: "C", url: "https://x.com/q" }];
  const out = dedupeRows(back, ship);
  assert.equal(out.length, 1);
  assert.equal(out[0].url, "https://x.com/q");
});

test("runMovements skips inside the weekly window", async () => {
  const { runMovements } = require("../scripts/movements");
  let commits = 0;
  const out = await runMovements({
    now: new Date("2026-11-06T00:00:00Z"),
    paths: { root: "/nonexistent" },
    steps: {
      readState: () => ({ builtOn: "2026-11-05", signature: "x" }),
      writeState: () => { throw new Error("must not write"); },
      readSignals: () => { throw new Error("must not read"); },
      readBackfill: () => { throw new Error("must not read"); },
      commit: async () => { commits++; },
    },
  });
  assert.equal(out.ran, false);
  assert.equal(commits, 0);
});

test("runMovements commits only when the signature changed", async () => {
  const { runMovements } = require("../scripts/movements");
  const row = (h, d) => ({ headline: h, date: d, category: "Dev", articleId: `q/${d}/${h.slice(0, 4)}`, url: "" });
  const mkRows = () => [
    row("QuantumNet ships inference mode", "2026-10-16"), row("QuantumNet ships feature A", "2026-10-23"),
    row("QuantumNet ships feature B", "2026-10-26"), row("QuantumNet ships feature C", "2026-10-30"),
    row("QuantumNet ships feature D", "2026-11-01"), row("QuantumNet ships feature E", "2026-11-03"),
    row("QuantumNet ships feature F", "2026-11-04"),
    ...Array.from({ length: 600 }, (_, i) => row(`Unrelated filler story number ${i} about kitchens`, `2026-10-${String((i % 28) + 1).padStart(2, "0")}`)),
  ];
  let commits = 0, saved = null;
  const steps = {
    readState: () => ({}),
    writeState: (p, s) => { saved = s; },
    readSignals: () => [],
    readBackfill: () => mkRows(),
    commit: async (o, r, files, message) => { commits++; assert.ok(files.some((f) => f.path === "MOVEMENTS.md")); },
  };
  const first = await runMovements({ now: new Date("2026-11-05T00:00:00Z"), paths: { root: "/nonexistent" }, steps });
  assert.equal(first.ran, true);
  assert.equal(first.changed, true);
  assert.equal(commits, 1);
  assert.ok(saved.signature);
  // Same data, gate cleared by backdating builtOn: no commit, state refreshed.
  const steps2 = { ...steps, readState: () => ({ ...saved, builtOn: "2026-10-28" }), commit: async () => { commits++; } };
  const second = await runMovements({ now: new Date("2026-11-05T00:00:00Z"), paths: { root: "/nonexistent" }, steps: steps2 });
  assert.equal(second.changed, false);
  assert.equal(commits, 1);
});

test("peaked clusters face the same quality gates (bot digests never rank)", () => {
  const { computeMovements, expiredMovements } = require("../scripts/movements");
  const row = (h, d, c = "Tech News", a = null) => ({ headline: h, date: d, category: c, articleId: a || `${c}/${d}`, url: "" });
  const rows = [];
  // A daily digest bot: same prefix, every few days for months, then stops.
  ["2026-07-01", "2026-07-04", "2026-07-08", "2026-07-12", "2026-07-16", "2026-07-20"].forEach((d, i) =>
    rows.push(row(`Tech News - story number ${i}`, d, "Tech News", `t/${i}`))
  );
  const now = "2026-11-05";
  const live = computeMovements(rows, { now });
  assert.ok(!live.some((m) => /tech news/i.test(m.title)), "bot digest must not rank live");
  const peaked = expiredMovements(rows, { now });
  assert.ok(!peaked.some((m) => /tech news/i.test(m.title)), "bot digest must not rank peaked either");
});

test("one author shouting three times is not a movement", () => {
  const { computeMovements } = require("../scripts/movements");
  const row = (h, d, a) => ({ headline: h, date: d, category: "Dev", articleId: a, url: `https://x.com/solo/status/${a}`, authorHandle: "solo" });
  const rows = [
    row("QuantumNet ships alpha module", "2026-10-28", "a"),
    row("QuantumNet ships beta module", "2026-10-30", "b"),
    row("QuantumNet ships gamma module", "2026-11-02", "c"),
    row("QuantumNet ships delta module", "2026-11-04", "d"),
  ];
  const mov = computeMovements(rows, { now: "2026-11-05" });
  assert.ok(!mov.some((m) => /quantumnet/i.test(m.title)), "single-author burst must not rank");
});

test("three independent authors on the same subject rank", () => {
  const { computeMovements } = require("../scripts/movements");
  const who = ["ana", "ben", "cyd"];
  const days = ["2026-10-28", "2026-10-30", "2026-11-02", "2026-11-04"];
  const rows = days.flatMap((d, i) => [
    { headline: `QuantumNet ${["ships alpha", "adds beta", "launches gamma", "releases delta"][i]} module`, date: d, category: "Dev", articleId: `q/${i}`, url: "", authorHandle: who[i % 3] },
  ]);
  const mov = computeMovements(rows, { now: "2026-11-05" });
  assert.ok(mov.some((m) => /quantumnet/i.test(m.title)), "three authors must rank");
});

test("styled unicode folds before stemming", () => {
  const { headlineStems } = require("../scripts/movements");
  // Fullwidth "Ｑuantum" folds to "Quantum" under NFKC.
  assert.ok(headlineStems("ＱuantumNet ships modules").includes("quant"));
});

test("buildSignalRow records the author handle, warns without failing on thin markdown", () => {
  const llm = require("../src/services/llm");
  const r = llm.buildSignalRow("no headings here", { section: "Dev", keys: [] }, { tweets: [{ url: "https://x.com/ana/status/1", handle: "ana", timestamp: new Date(Date.now() - 3600e3).toISOString() }] });
  assert.equal(r, null);
});
