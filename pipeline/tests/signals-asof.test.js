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
});

test("the history is full weeks to a Sunday, so a new day never moves or rewrites a published week", () => {
  const upTo = (date) => signalsHistory([...archive, row(99, date, "Notes on something else")], 2);
  // 2026-11-08 is a Sunday. It counts as a full week only once there is something after it.
  assert.deepEqual(signalsHistory(archive, 2).map((w) => [w.asOf, w.stories]), [["2026-11-01", 4], ["2026-10-25", 0]]);
  const monday = upTo("2026-11-09");
  assert.deepEqual(monday.map((w) => [w.asOf, w.stories]), [["2026-11-08", 5], ["2026-11-01", 4]]);
  for (const day of ["2026-11-10", "2026-11-14T23:59:00Z", "2026-11-15"]) assert.deepEqual(upTo(day), monday, day);
  assert.deepEqual(upTo("2026-11-16")[1], monday[0], "a week later it is the same entry, one place down");
  assert.deepEqual(monday[1], signalsHistory(archive, 1)[0], "the later name does not change the earlier week");
});

test("an undated headline counts from its digest's date, so a later one never reaches an earlier week", () => {
  // Digest 1 holds the first week, digest 2 the later one. "Aster" only starts the dated headlines; the five
  // undated rows use it mid-headline, which makes it a name wherever they count.
  const inDigest = (n, rows) => rows.map((r) => ({ ...r, digest_number: n }));
  const week = inDigest(2, [5, 6, 7, 8, 9].map((id) => row(id, id < 7 ? "2026-11-07" : "2026-11-08", "Aster adds search")));
  const undated = (n) => inDigest(n, [10, 11, 12, 13, 14].map((id) => row(id, null, "Benchmarks for Aster")));
  const base = [...inDigest(1, first), ...week];
  const at = (rows, asOf) => computeSignals(rows, { asOf });

  // In digest 2 (published with the later week): no effect on the first week, counted in the newest.
  assert.deepEqual(at([...base, ...undated(2)], "2026-11-01"), at(base, "2026-11-01"));
  assert.deepEqual(computeSignals([...base, ...undated(2)]).mostCovered.map((m) => m.name), ["Aster"]);
  assert.deepEqual(computeSignals(base).mostCovered.map((m) => m.name), []);
  // In digest 1 (published by the first week): counted there too.
  assert.notDeepEqual(at([...base, ...undated(1)], "2026-11-01"), at(base, "2026-11-01"));
});

test("the newest week still uses all dated evidence, including the earlier stories", () => {
  assert.deepEqual(computeSignals(archive), {
    asOf: "2026-11-08", stories: 5, rising: [],
    mostCovered: [{ name: "Aster", stories: 5, weeks: [0, 0, 4, 5], categories: ["Research"] }],
  });
});
