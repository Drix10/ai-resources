require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createRunReport, STAGES } = require("../src/utils/runReport");

test("every stage starts at zero and counts what is added", () => {
  const report = createRunReport();
  for (const stage of STAGES) assert.equal(report.totals()[stage], 0, stage);
  report.add("read", "", 12);
  report.add("thin");
  report.add("written", "", 3);
  const totals = report.totals();
  assert.equal(totals.read, 12);
  assert.equal(totals.thin, 1);
  assert.equal(totals.written, 3);
  assert.equal(totals.rejected, 0);
});

test("rejections keep their reason text, most frequent first", () => {
  const report = createRunReport();
  report.add("rejected", '"10 am" does not match the post');
  report.add("rejected", "These names are not in the post: Dec");
  report.add("rejected", '"10 am" does not match the post');
  const totals = report.totals();
  assert.equal(totals.rejected, 3);
  assert.deepEqual(Object.entries(totals.reasons), [
    ['"10 am" does not match the post', 2],
    ["These names are not in the post: Dec", 1],
  ]);
});

test("a stage that is not in the report is a mistake, not a silent count", () => {
  const report = createRunReport();
  assert.throws(() => report.add("skipped-as-boring"), /unknown run-report stage/);
});

test("the summary is one line with every stage", () => {
  const report = createRunReport();
  report.add("read", "", 490);
  report.add("thin", "", 200);
  report.add("duplicate", "", 60);
  report.add("rejected", "names", 90);
  report.add("written", "", 140);
  assert.equal(report.summary(), "Run report: 490 read, 200 thin, 60 duplicate, 90 rejected, 140 written, 0 queued, 0 failed");
});

test("the file holds the totals, the reasons and when it finished", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "run-report-"));
  const report = createRunReport();
  report.add("read", "", 2);
  report.add("rejected", "thin", 1);
  const file = report.write(path.join(dir, "run-report.json"));
  const written = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(written.read, 2);
  assert.equal(written.rejected, 1);
  assert.deepEqual(written.reasons, { thin: 1 });
  assert.match(written.finishedAt, /^\d{4}-\d{2}-\d{2}T/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("a folder's batch summary folds into the run totals, and an unnamed rejection still counts", () => {
  const { recordBatch } = require("../src/utils/runReport");
  const report = createRunReport();
  recordBatch(report, { read: 10, written: 4, rejected: 5, duplicate: 1, failed: 0, reasons: ["\"10 am\" does not match the post", "names are not in the post"] });
  recordBatch(report, { read: 6, written: 0, rejected: 2, duplicate: 0, failed: 4 });
  const totals = report.totals();
  assert.equal(totals.read, 16);
  assert.equal(totals.written, 4);
  assert.equal(totals.rejected, 7);
  assert.equal(totals.duplicate, 1);
  assert.equal(totals.failed, 4);
  assert.equal(totals.reasons['"10 am" does not match the post'], 1);
  assert.equal(totals.reasons["no reason recorded"], 5);
  assert.equal(recordBatch(null, { read: 3 }), null, "a run without a report is a no-op");
});
