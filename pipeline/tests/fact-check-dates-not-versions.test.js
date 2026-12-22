require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const llm = require("../src/services/llm");

const article = (summary) => ({
  emoji: "🚀",
  value: 4,
  title: "Acme announcement",
  summary,
  points: [{ label: "Details", text: "See announcement." }],
});

test("dates like December 25 and comparisons like vs 178 are not flagged as model versions", () => {
  const datePost = "The sale runs from December 20 to 25.";
  const dateErrors = llm.validateArticle(article("The sale runs until December 25."), datePost).join(" | ");
  assert.doesNotMatch(dateErrors, /"December 25" is not in the post/);

  const vsPost = "Fooql found 178 bugs vs 120 for Barql.";
  const vsErrors = llm.validateArticle(article("Barql found 120 bugs vs 178 for Fooql."), vsPost).join(" | ");
  assert.doesNotMatch(vsErrors, /"vs 178" is not in the post/);
});

test("a real model version mismatch like GPT 6 for GPT 5 is still rejected", () => {
  const post = "Acme released GPT 5 today.";
  const errors = llm.validateArticle(article("Acme released GPT 6 today."), post).join(" | ");
  assert.match(errors, /"GPT 6" is not in the post/);
});

test("the day in a date is not a count the noun check asks about", () => {
  const post = "Acme plans to launch on December 25. The launch supports 25 teams with faster model responses.";
  const errors = llm.validateArticle(article("Acme plans a December 25 launch. The launch supports 25 teams with faster model responses."), post).join(" | ");
  assert.doesNotMatch(errors, /does not match the post/);
  // a count is still checked: the post gives 25 with teams, not models
  const counted = llm.validateArticle(article("Acme plans a December 25 launch for 25 models."), post).join(" | ");
  assert.match(counted, /"25 models" does not match the post/);
});
