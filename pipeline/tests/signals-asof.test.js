require("./_env");
const test = require("node:test");
const assert = require("node:assert/strict");
const { computeSignals, signalsHistory } = require("../src/services/signals");

const row = (id, date, title) => ({
  date, title, category: "Research",
  source_urls: [`https://x.com/acc${id}/status/${1000 + id}`],
  github_url: `https://github.com/o/r/blob/main/resources-${id}.md`,
});

// At first "Aster" only starts headlines. Only the later mid-headline uses
// establish it as a name, so they must not promote it in the earlier week.
const first = [1, 2, 3, 4].map((id) =>
  row(id, id < 3 ? "2026-10-31" : "2026-11-01T23:59:00Z", "Aster adds streaming"));
const later = [5, 6, 7, 8, 9].map((id) =>
  row(id, id < 7 ? "2026-11-07" : "2026-11-08", "Benchmarks for Aster"));
const archive = Object.freeze([...first, ...later]);

test("a later name cannot change the signals published at an earlier cutoff", () => {
  const snapshot = computeSignals(first);
  assert.equal(snapshot.stories, 4);
  assert.deepEqual(snapshot.rising, []);
  assert.deepEqual(computeSignals(archive, { asOf: snapshot.asOf }), snapshot);
  assert.deepEqual(signalsHistory(archive, 2)[1], signalsHistory(first, 1)[0]);
});

test("undated headlines are the oldest archive, so they still teach names for every week", () => {
  // "Aster" only starts these headlines; only the five teaching rows use it mid-headline.
  const week = [5, 6, 7, 8, 9].map((id) => row(id, id < 7 ? "2026-11-07" : "2026-11-08", "Aster adds search"));
  const teach = (date) => [10, 11, 12, 13, 14].map((id) => row(id, date, "Benchmarks for Aster"));
  const names = (extra) => computeSignals([...first, ...week, ...extra]).mostCovered.map((m) => m.name);
  assert.deepEqual(names([]), []);
  assert.deepEqual(names(teach(null)), ["Aster"], "undated rows count, like rows dated long before");
  assert.deepEqual(names(teach("2020-01-01")), ["Aster"]);
});

test("the newest week still uses all dated evidence, including the earlier stories", () => {
  assert.deepEqual(computeSignals(archive), {
    asOf: "2026-11-08", stories: 5, rising: [],
    mostCovered: [{ name: "Aster", stories: 5, weeks: [0, 0, 4, 5], categories: ["Research"] }],
  });
});
