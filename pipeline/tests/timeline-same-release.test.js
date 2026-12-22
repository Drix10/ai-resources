require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const { sameStory, storyWords } = require("../src/services/kbTopics");

// Two rows as the timeline builds them: a title and the day the briefing is dated.
const row = (title, date = "2026-12-10") => ({ title, date, words: storyWords(title) });
const same = (a, b) => sameStory(row(a), row(b));

test("one launch written two ways is one story", () => {
  // 4 of 5 words shared, and only one of the two headlines names the company.
  assert.equal(same("Gemini Helium launch announced by Google", "Gemini Helium launch announced, available today"), true);
  // "released" against "release", plus two names only the longer one carries.
  assert.equal(same("Opus 5.6 release – new version smarter at coding", "Claude Opus 5.6 and Claude Sonnet 5.6 released"), true);
  // The same versioned name in different words.
  assert.equal(same("Anthropic ships Claude Opus 5.5 model", "Anthropic launches Claude Opus 5.5"), true);
});

test("release, released and releases are the same word", () => {
  for (const title of ["Foo 2.0 released", "Foo 2.0 release", "Foo 2.0 releases"]) {
    assert.ok(storyWords(title).all.has("releas"), title);
  }
});

test("two versions of one name stay apart", () => {
  assert.equal(same("Opus 5.5 release", "Opus 5.6 release"), false);
  assert.equal(same("GPT-6.2 adds tool calls", "GPT-6.3 adds tool calls"), false);
  assert.equal(same("Fern 0.1 release with 10M context", "Fern 0.2 release with 10M context"), false);
});

test("two different products on one day stay apart, and so do two days far apart", () => {
  assert.equal(same("Claude Code adds a terminal", "Claude Cowork ships a desktop app"), false);
  assert.equal(sameStory(row("Opus 5.6 released", "2026-12-10"), row("Opus 5.6 released", "2026-12-20")), false);
});
