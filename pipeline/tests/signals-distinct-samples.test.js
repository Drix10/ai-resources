require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const { computeSignals } = require("../src/services/signals");

// Rows as hfDataset.parseTar gives them: one per briefing item.
let n = 0;
const row = (title, date) => {
  n += 1;
  return {
    title,
    date,
    category: "AI Developer Tools",
    source_urls: [`https://x.com/acc${n}/status/${1000 + n}`],
    github_url: `https://github.com/o/r/blob/main/x/resources-${n}.md`,
    anchor: "",
  };
};
const day = (d) => `2026-12-${String(d).padStart(2, "0")}`;
const headlines = (entry) => entry.samples.map((s) => s.headline);

test("two rising names sharing stories show different sample headlines", () => {
  n = 0;
  const rows = [];
  // The shared stories are the newest, so both entries would pick them first.
  for (const word of ["alpha", "beta", "gamma", "delta"]) {
    rows.push(row(`Teams pair Zorbit with Quillan ${word}`, day(11)));
  }
  for (const word of ["alpha", "beta", "gamma", "delta", "epsilon", "zeta"]) {
    rows.push(row(`Teams try Zorbit tools ${word}`, day(9)));
    rows.push(row(`Teams try Quillan tools ${word}`, day(10)));
  }

  const { rising } = computeSignals(rows);
  assert.equal(rising.length, 2);
  const [first, second] = rising;
  assert.equal(first.samples.length, 5);
  assert.equal(second.samples.length, 5);
  assert.deepEqual(
    headlines(second).filter((h) => headlines(first).includes(h)),
    [],
    "the second entry skips the headlines the first already shows",
  );
});

test("a rising name whose stories were all shown above keeps one sample", () => {
  n = 0;
  const rows = [];
  // Quillan only appears with Zorbit or Marnix, and both entries rank above it,
  // so between them they show every Quillan story.
  rows.push(
    row("Teams pair Zorbit with Quillan alpha", day(11)),
    row("Teams pair Zorbit with Quillan beta", day(11)),
    row("Teams pair Zorbit with Quillan gamma", day(10)),
    row("Teams pair Marnix with Quillan delta", day(11)),
    row("Teams pair Marnix with Quillan epsilon", day(10)),
    row("Teams pair Marnix with Quillan zeta", day(10)),
  );
  for (const word of ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta"]) {
    rows.push(row(`Teams try Zorbit tools ${word}`, day(9)));
  }
  for (const word of ["alpha", "beta", "gamma", "delta", "epsilon", "zeta"]) {
    rows.push(row(`Teams try Marnix tools ${word}`, day(9)));
  }

  const { rising } = computeSignals(rows);
  assert.deepEqual(rising.map((r) => r.name), ["Zorbit", "Marnix", "Quillan"]);
  const quillan = rising[2];
  assert.equal(quillan.samples.length, 1, "no fresh headline left, so it keeps one sample");
  assert.equal(quillan.samples[0].headline, "Teams pair Marnix with Quillan delta", "it keeps its first sample");
});
