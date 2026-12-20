require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const llm = require("../src/services/llm");

// A small article that only says what the post says, so the month check is the only thing under test.
const article = (summary) => ({
  emoji: "🚀",
  value: 4,
  title: "Acme ships Fooql",
  summary,
  points: [{ label: "Release", text: "Fooql is out." }],
});

test("a lower-case month in the post is still a month the article may use", () => {
  const post = "Acme shipped Fooql in march. It is open source.";
  const errors = llm.validateArticle(article("Acme shipped Fooql in March. It is open source."), post).join(" | ");
  assert.doesNotMatch(errors, /"March" is not in the post/);
});

test("a month the post does not name is still rejected", () => {
  const post = "Acme shipped Fooql in april. It is open source.";
  const errors = llm.validateArticle(article("Acme shipped Fooql in March. It is open source."), post).join(" | ");
  assert.match(errors, /"March" is not in the post/);
});

test("may as a verb in the post is not read as a month", () => {
  const post = "Acme may reach 5 teams. Fooql is open source.";
  const errors = llm.validateArticle(article("Acme may reach 5 teams. Fooql is open source."), post).join(" | ");
  assert.doesNotMatch(errors, /"May" is not in the post/, "a verb may is not a month in the post");
});

test("a verb may in the post does not let the article invent the month May", () => {
  const post = "This may change things. Acme shipped Fooql in march. It is open source.";
  const errors = llm.validateArticle(article("Acme shipped Fooql in May. It is open source."), post).join(" | ");
  assert.match(errors, /"May" is not in the post/);
});
