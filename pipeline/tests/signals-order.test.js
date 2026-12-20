require("./_env");
const test = require("node:test");
const assert = require("node:assert/strict");
const { computeSignals, signalsHistory } = require("../src/services/signals");

// Two equally strong new names, plus one covered at the same rate last week.
const rows = [];
for (const [name, previous] of [["Gemini"], ["DeepMind"], ["Claude"], ["Claude", true]]) {
  for (const [i, category] of ["Tools", "Tools", "Research", "Tools", "News"].entries()) {
    rows.push({
      title: `Update for ${name} on servers`,
      date: previous ? "2026-12-04" : i < 3 ? "2026-12-11" : "2026-12-10",
      category,
      source_urls: [`https://x.com/acc${i}/status/${1000 + rows.length}`],
      github_url: "https://github.com/o/r/blob/main/resources.md",
      anchor: `${name}-${i}`,
    });
  }
}
const reversed = [...rows].reverse();

test("same-day categories, headlines and briefing links order signals independently of input", () => {
  const signals = computeSignals(rows);
  assert.deepEqual(computeSignals(reversed), signals);
  const { rising, mostCovered } = signals;
  assert.deepEqual(rising.map((s) => s.name), ["DeepMind", "Gemini"]);
  assert.deepEqual(mostCovered.map((s) => s.name), ["Claude"]);
  for (const entry of [...rising, ...mostCovered]) {
    assert.deepEqual(entry.categories, ["Tools", "News", "Research"]);
  }
  assert.deepEqual(rising[0].samples.map((s) => s.briefing.split("#")[1]),
    ["DeepMind-2", "DeepMind-0", "DeepMind-1", "DeepMind-4", "DeepMind-3"]);
});

test("history preserves the order of tied signals when archive rows are reversed", () => {
  assert.deepEqual(signalsHistory(reversed), signalsHistory(rows));
});
