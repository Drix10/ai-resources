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

// The post names a real month in each case below, so the month check is active and a false source month would show.
const monthErrors = (post, summary) => llm.validateArticle(article(summary), post).join(" | ");

test("a verb may in the post does not let the article invent the month May", () => {
  for (const post of [
    "This may change things. Acme shipped Fooql in march. It is open source.",
    "Acme shipped Fooql in March. This may help teams. It is open source.",
    "Acme may reach 5 teams after shipping Fooql on march 3. It is open source.",
  ]) assert.match(monthErrors(post, "Acme shipped Fooql in May. It is open source."), /"May" is not in the post/, post);
});

test("a lower-case word that spells a month is not one outside a date context", () => {
  const post = "Acme shipped Fooql in April, but bugs mar the launch. It is open source.";
  assert.match(monthErrors(post, "Acme shipped Fooql in March. It is open source."), /"March" is not in the post/);
});

test("lower-case months in a date context count, may included", () => {
  for (const [post, month] of [["Acme shipped Fooql in may. It is open source.", "May"], ["Acme shipped Fooql on march 3. It is open source.", "March"], ["Acme shipped Fooql in early april. It is open source.", "April"]]) {
    assert.doesNotMatch(monthErrors(post, `Acme shipped Fooql in ${month}. It is open source.`), new RegExp(`"${month}" is not in the post`), post);
  }
});
