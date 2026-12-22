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

test("the reader counts the thin posts it drops as read and thin, since the writer never sees them", async () => {
  const os = require("os");
  const TwitterService = require("../src/services/twitter");
  for (const t of require("../src/utils/helpers").logger.transports) t.silent = true;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "run-report-thin-"));
  try {
    const service = new TwitterService({ storePath: path.join(dir, "ids.json") });
    const idAt = (ms) => ((BigInt(Math.round(ms)) - 1288834974657n) << 22n).toString();
    const post = (i, n) => {
      const id = idAt(Date.now() - (i + 1) * 60000);
      const text = Array.from({ length: n }, (_, w) => `w${i}x${w}`).join(" ") + " with benchmarks on GPUs";
      return { tweetId: id, url: `https://x.com/u/status/${id}`, timestamp: "", text, mainText: "x", links: [], images: [], truncated: false, isAd: false, isReply: false };
    };
    const posts = [post(0, 35), post(1, 3), post(2, 35), post(3, 4), post(4, 2)];
    service.driver = { wait: async () => true, executeScript: async (s) => (typeof s === "function" ? posts : String(s).includes("scrollHeight") ? true : undefined) };
    service.runReport = createRunReport();
    await service.findContent("AI Developer Tools", { lastRead: new Date(Date.now() - 3600000).toISOString() });
    assert.equal(service.runReport.totals().thin, 3);
    assert.equal(service.runReport.totals().read, 3);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a draft the gate rejects reaches the run report with the gate's own reason", async () => {
  const llm = require("../src/services/llm");
  const POST = "Acme released Fooql 2.0 with 3x faster joins. Benchmarks on TPC-H show 120 ms down from 360 ms per query. It is open source under the MIT license and ships today.";
  // Every draft claims 5x: a number the post never says, so the gate rejects it on every try.
  const BAD = ["EMOJI: 🚀", "VALUE: 4", "TITLE: Acme Fooql 2.0 makes joins 5x faster",
    "SUMMARY: Acme released Fooql 2.0, a query engine release with joins that run five times faster than before. TPC-H benchmarks drop from 360 ms to 120 ms per query. The project is open source under the MIT license.",
    "POINTS:", "- Speed: joins are 5x faster, from 360 ms to 120 ms on TPC-H", "- License: MIT, open source"].join("\n");
  const orig = { text: llm.generateArticleText, page: llm.fetchLinkedPage };
  llm.generateArticleText = async () => BAD;
  llm.fetchLinkedPage = async () => null;
  const report = createRunReport();
  llm.setRunReport(report);
  try {
    const src = (i) => [{ text: `${POST} Run ${i}.`, url: `https://x.com/acme/status/${i}`, links: [], images: [] }];
    await assert.rejects(llm.generateMarkdownBatched([src(1), src(2)], "T"));
    const { rejected, reasons } = report.totals();
    assert.equal(rejected, 2);
    assert.equal(reasons["no reason recorded"], undefined, "each rejection carries a reason");
    assert.ok(Object.keys(reasons).some((r) => /5x|5/.test(r)), `the reason names the number: ${JSON.stringify(reasons)}`);

    // One draft passes, one does not: below the two a file needs, so nothing ships and the passed one is not written.
    const held = createRunReport();
    llm.setRunReport(held);
    llm.generateArticleText = async (prompt) => (prompt.includes("Run 3.") ? BAD.replace(/5x/g, "3x").replace("five times", "three times") : BAD);
    await assert.rejects(llm.generateMarkdownBatched([src(3), src(4)], "T"), { code: "MARKDOWN_QUALITY_REJECTED" });
    const t = held.totals();
    assert.equal(t.written, 0, "a file that does not ship writes nothing");
    assert.equal(t.rejected, 2);
    assert.equal(t.reasons["passed, but its file did not ship (too few passed, or the writer failed)"], 1);
  } finally {
    llm.generateArticleText = orig.text;
    llm.fetchLinkedPage = orig.page;
    llm.setRunReport(null);
  }
});
