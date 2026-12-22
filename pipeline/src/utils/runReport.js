const fs = require("fs");
const path = require("path");

// Totals for one run: how many posts were read, and why the rest were dropped, so a change to the gates can be
// compared with the run before it. The per-category log lines say the same thing one folder at a time; this keeps
// the run's own total, prints it as one line at the end, and can be written next to the run as run-report.json
// (not committed: every run overwrites it).
const STAGES = ["read", "thin", "duplicate", "rejected", "written", "queued", "failed"];

function createRunReport() {
  const counts = Object.fromEntries(STAGES.map((stage) => [stage, 0]));
  const reasons = new Map();

  // add("rejected", "these names are not in the post") counts the outcome and the reason that produced it.
  const add = (stage, reason = "", n = 1) => {
    if (!Object.prototype.hasOwnProperty.call(counts, stage)) throw new Error(`unknown run-report stage: ${stage}`);
    counts[stage] += n;
    if (stage === "rejected" && reason) reasons.set(reason, (reasons.get(reason) || 0) + n);
    return counts[stage];
  };

  // The reasons, most frequent first, so the biggest cause of a drop reads first.
  const totals = () => ({ ...counts, reasons: Object.fromEntries([...reasons].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) });

  const summary = () => `Run report: ${STAGES.map((stage) => `${counts[stage]} ${stage}`).join(", ")}`;

  const write = (filePath) => {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${JSON.stringify({ ...totals(), finishedAt: new Date().toISOString() }, null, 2)}\n`);
    return filePath;
  };

  return { add, totals, summary, write };
}

// One folder's batch summary, as generateMarkdownBatched already counts it, folded into the run's totals. A report
// that is not there is a run started without one, so this stays a no-op rather than a failure.
function recordBatch(report, { read = 0, written = 0, rejected = 0, duplicate = 0, failed = 0, reasons = [] } = {}) {
  if (!report) return null;
  report.add("read", "", read);
  report.add("written", "", written);
  report.add("duplicate", "", duplicate);
  report.add("failed", "", failed);
  for (const reason of reasons) report.add("rejected", reason);
  // A rejection the batch could not name (a SKIP, a value too low) still counts, under its own label.
  if (rejected > reasons.length) report.add("rejected", "no reason recorded", rejected - reasons.length);
  return report;
}

module.exports = { createRunReport, recordBatch, STAGES };
