require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const { computeSignals, signalsMarkdown, nameRuns, vocabulary } = require("../src/services/signals");

// Rows as hfDataset.parseTar gives them: one per briefing item.
let n = 0;
const row = (title, date, handle = `acc${n}`, category = "AI Developer Tools") => {
  n += 1;
  return { title, date, category, source_urls: [`https://x.com/${handle}/status/${1000 + n}`], github_url: `https://github.com/o/r/blob/main/x/resources-${n}.md`, anchor: "" };
};
const day = (d) => `2026-12-${String(d).padStart(2, "0")}`;

// Eight quiet weeks of background, then this week (Dec 5-11).
const corpus = () => {
  n = 0;
  const rows = [];
  for (let w = 1; w <= 8; w++) {
    const date = new Date(Date.parse("2026-12-11") - w * 7 * 864e5 - 864e5).toISOString().slice(0, 10);
    for (let i = 0; i < 10; i++) rows.push(row(`Background item ${w}-${i} about servers`, date));
    for (let i = 0; i < 5; i++) rows.push(row("Update for Claude on servers", date)); // steady: five a week
  }
  for (let i = 0; i < 10; i++) rows.push(row(`Background item now-${i} about servers`, day(9)));
  for (let i = 0; i < 5; i++) rows.push(row("Update for Claude on servers", day(9 + (i % 2))));
  // New this week: five accounts on two days, written as "Nano Banana" and once as "Banana".
  rows.push(
    row("Nano Banana 3 adds object swap", day(9), "pix"),
    row("Nano Banana 3 lands in Scenario", day(10), "scen"),
    row("Krea adds Nano Banana 3", day(10), "krea"),
    row("Nano Banana 3 review: 8K output", day(11), "rev"),
    row("Banana model tops image arena", day(11), "arena"),
  );
  // One post carried by two categories is one story; one account alone is no trend.
  const dup = row("Zorp engine launches", day(10), "zorp");
  rows.push(dup, { ...dup, category: "Tech VIPs" });
  for (let i = 0; i < 4; i++) rows.push(row(`Solo Thing update ${i}`, day(9 + (i % 2)), "solo"));
  return rows;
};

test("a name barely seen before, from several accounts on several days, is new; its parts are one signal", () => {
  const sig = computeSignals(corpus());
  assert.equal(sig.asOf, "2026-12-11", "as of the newest briefing, so an unchanged corpus gives the same output");
  assert.equal(sig.rising.length, 1);
  const [nano] = sig.rising;
  assert.equal(nano.name, "Nano Banana");
  assert.equal(nano.stage, "new");
  assert.equal(nano.stories, 5);
  assert.equal(nano.accounts, 5);
  assert.deepEqual(nano.weeks, [0, 0, 0, 5]);
  assert.equal(nano.samples[0].date, "2026-12-11", "newest first");
  assert.ok(nano.samples[0].url.startsWith("https://x.com/"));
});

test("steady names are covered but not rising; one account alone is no trend; a shared post counts once", () => {
  const sig = computeSignals(corpus());
  const names = sig.mostCovered.map((m) => m.name);
  assert.ok(names.includes("Claude") && !sig.rising.some((r) => r.name === "Claude"));
  assert.ok(!names.some((m) => /Solo/.test(m)), "four stories from one account");
  assert.ok(!names.includes("Zorp"), "one post in two categories is one story");
  assert.equal(sig.stories, 10 + 5 + 5 + 1 + 4);
});

test("names: sentence-case openers and ordinary words are not names; versions and inner capitals are", () => {
  const vocab = vocabulary([{ title: "Users love Krea" }, { title: "Teams adopt Krea" }]);
  assert.deepEqual(nameRuns("Background item about servers", vocab), []);
  assert.deepEqual(nameRuns("Krea adds GPT-6.2 to DeepMind tools", vocab), [["Krea"], ["GPT-6.2"], ["DeepMind"]]);
  assert.deepEqual(nameRuns("New Nano Banana 3 in December", vocab), [["Nano", "Banana"]], "New, 3 and months are not names");
});

test("SIGNALS.md lists rising names with their sources, the most covered and the method", () => {
  const md = signalsMarkdown(computeSignals(corpus()));
  assert.match(md, /^# Signals: what is accelerating in AI\n/);
  assert.ok(md.includes("### Nano Banana · new"));
  assert.ok(md.includes("5 stories this week (usual: 0) · 5 accounts · 0 → 0 → 0 → 5 stories a week"));
  assert.ok(md.includes("| Claude | 5 | 5 → 5 → 5 → 5 |"));
  assert.ok(md.includes("## Method"));
  const quiet = signalsMarkdown({ asOf: "2026-12-11", stories: 0, rising: [], mostCovered: [] });
  assert.ok(quiet.includes("_Nothing is covered well above its usual level this week._"));
});

test("a common word is no signal at four stories, and a name seen often long ago is not new", () => {
  const rows = corpus();
  // "Widget" is an ordinary word (headlines also write "widget"); "Atlas" was big six months ago.
  rows.push(row("Desk widget for agents", "2026-12-01"));
  for (let i = 0; i < 4; i++) rows.push(row(`Teams adopt Widget ${"ABCD"[i]}`, day(9 + (i % 2))));
  for (let i = 0; i < 30; i++) rows.push(row("Launch of Atlas robot", "2026-06-10"));
  for (let i = 0; i < 5; i++) rows.push(row("Hands-on with Atlas robot", day(9 + (i % 2))));
  const sig = computeSignals(rows);
  assert.ok(!sig.rising.some((r) => /Widget/.test(r.name)), "a lone ordinary word needs six stories");
  const atlas = sig.rising.find((r) => r.name.startsWith("Atlas"));
  assert.ok(!atlas || atlas.stage === "rising", "seen often before the eight weeks: never new");
});

test("a post briefed in two categories is one story in both; lower-case names like xAI still count", () => {
  const rows = corpus();
  for (let i = 0; i < 6; i++) rows.push(row("Users adopt xAI tools", day(9 + (i % 2))));
  const vocab = vocabulary(rows);
  assert.deepEqual(nameRuns("Users adopt xAI tools", vocab), [["xAI"]], "xAI is a name, not an ordinary word");
  const dup = row("Hands-on with Zorbit Mesh", day(10), "zz1");
  rows.push(dup, { ...dup, category: "Tech VIPs", source_urls: [dup.source_urls[0].replace("x.com", "X.com")] });
  for (let i = 0; i < 4; i++) rows.push(row("Hands-on with Zorbit Mesh", day(9 + (i % 2)), `zz${i + 2}`));
  const zorbit = computeSignals(rows).rising.find((r) => r.name === "Zorbit Mesh");
  assert.equal(zorbit.stories, 5, "the shared post counts once, even with X.com in capitals");
  assert.ok(zorbit.categories.includes("Tech VIPs") && zorbit.categories.includes("AI Developer Tools"));
});

test("a name in rising is not repeated in most covered", () => {
  const sig = computeSignals(corpus());
  const rising = new Set(sig.rising.map((r) => r.name));
  const repeated = sig.mostCovered.map((m) => m.name).filter((n) => rising.has(n));
  assert.deepEqual(repeated, [], "Nano Banana is rising, so it is not listed again as most covered");
});

test("Astra and GPT-6.3 Astra over the same stories give one entry", () => {
  const rows = corpus();
  // Astra is steady: about a dozen stories a week for eight weeks, so it is not rising itself.
  for (let w = 1; w <= 8; w++) {
    const date = new Date(Date.parse("2026-12-11") - w * 7 * 864e5 - 864e5).toISOString().slice(0, 10);
    for (let i = 0; i < 12; i++) rows.push(row(`Lab tests Astra robot ${w}-${i}`, date));
  }
  // This week: 14 Astra stories, six of them headlined "GPT-6.3 Astra" (a new name).
  for (let i = 0; i < 6; i++) rows.push(row(`GPT-6.3 Astra ships to labs ${i}`, day(9 + (i % 3)), `gpt${i}`));
  for (let i = 0; i < 8; i++) rows.push(row(`Teams try Astra robot ${i}`, day(9 + (i % 3)), `astra${i}`));
  const sig = computeSignals(rows);
  const entries = [...sig.rising.map((r) => r.name), ...sig.mostCovered.map((m) => m.name)].filter((n) => /Astra/.test(n));
  assert.deepEqual(entries, ["GPT-6.3 Astra"], "one entry: the rising form, not a second Astra in most covered");
});

test("most covered names list the categories they are in, so a category filter can apply to them", () => {
  const sig = computeSignals(corpus());
  const claude = sig.mostCovered.find((m) => m.name === "Claude");
  assert.ok(claude, "Claude is most covered");
  assert.deepEqual(claude.categories, ["AI Developer Tools"]);
});
