require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const llm = require("../src/services/llm");

// A small article that only says what the post says, so the month and names checks are the only things under test.
const article = (summary) => ({
  emoji: "🚀",
  value: 4,
  title: "Acme ships Fooql",
  summary,
  points: [{ label: "Release", text: "Fooql is out." }],
});

const errorsFor = (post, summary) => llm.validateArticle(article(summary), post).join(" | ");

// The writer shortens the month the post gives in full. The month check reads both forms as the same month, so the
// only thing that can reject the draft is the names check: it treated "Dec" as a name the post never mentions.
const SHORT_MONTHS = [
  ["Jan", "January"], ["Feb", "February"], ["Mar", "March"], ["Apr", "April"], ["Jun", "June"], ["Jul", "July"],
  ["Aug", "August"], ["Sep", "September"], ["Sept", "September"], ["Oct", "October"], ["Nov", "November"], ["Dec", "December"],
];

test("a shortened month is not a name outside the post", () => {
  for (const [short, full] of SHORT_MONTHS) {
    const post = `Acme shipped Fooql on ${full} 3. It is open source.`;
    const errors = errorsFor(post, `Acme shipped Fooql on ${short} 3. It is open source.`);
    assert.doesNotMatch(errors, /These names are not in the post/, `${short} against ${full}: ${errors}`);
    assert.doesNotMatch(errors, /is not in the post/, `${short} against ${full}: ${errors}`);
  }
});

test("a shortened range is not a name outside the post", () => {
  const post = "Acme shipped Fooql between October and November. It is open source.";
  const errors = errorsFor(post, "Acme shipped Fooql between Oct-Nov. It is open source.");
  assert.doesNotMatch(errors, /These names are not in the post/, errors);
  assert.doesNotMatch(errors, /is not in the post/, errors);
});

test("a short month the post does not give is still rejected by the month check", () => {
  const post = "Acme shipped Fooql on December 3. It is open source.";
  const errors = errorsFor(post, "Acme shipped Fooql on Mar 3. It is open source.");
  assert.match(errors, /"Mar" is not in the post/, errors);
});

test("an all-caps month the post does not give is rejected too", () => {
  const post = "Acme shipped Fooql on December 3. It is open source.";
  for (const month of ["MAR", "MARCH"]) assert.match(errorsFor(post, `Acme shipped Fooql on ${month} 3. It is open source.`), /is not in the post/, month);
  assert.doesNotMatch(errorsFor(post, "Acme shipped Fooql on DEC 3. It is open source."), /is not in the post/);
});
