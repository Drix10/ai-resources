require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const llm = require("../src/services/llm");

const article = (summary) => ({
  emoji: "🚀",
  value: 4,
  title: "Acme shares Fooql tips",
  summary,
  points: [{ label: "Live", text: "Fooql tips live session." }],
});

test("times like 10:00 am and 10AM do not trigger a noun-pair mismatch for 10 am / 10 AM", () => {
  const postColon = "Acme shares 10 Fooql tips live at 10:00 am PT.";
  const errorsColon = llm.validateArticle(article("Acme shares 10 Fooql tips live at 10 am PT."), postColon).join(" | ");
  assert.doesNotMatch(errorsColon, /does not match the post/);

  const postCompact = "Acme shares 10 Fooql tips live at 10AM PT.";
  const errorsCompact = llm.validateArticle(article("Acme shares 10 Fooql tips live at 10 AM PT."), postCompact).join(" | ");
  assert.doesNotMatch(errorsCompact, /does not match the post/);
});

test("a wrong count noun pair like 10 tips for 12 tips is still rejected", () => {
  const post = "Acme shares 12 Fooql tips live at 10:00 am PT.";
  const errors = llm.validateArticle(article("Acme shares 10 tips live at 10 am PT."), post).join(" | ");
  assert.match(errors, /"10 tips" does not match the post/);
});

test("a time written 10:00 in the post reads as 10 before its next word", () => {
  const errors = llm.validateArticle(article("Acme shares 10 Fooql tips live at 10 Pacific."), "Acme shares 10 Fooql tips live at 10:00 Pacific.").join(" | ");
  assert.doesNotMatch(errors, /does not match the post/);
});
