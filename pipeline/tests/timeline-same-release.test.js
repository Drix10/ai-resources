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

// Cases from the real archive (2026-12-22 build).
test("two companies credited for the same words stay apart", () => {
  assert.equal(same("New coding model released by OpenAI", "New coding model released by Google"), false);
  assert.equal(same("Voice agent SDK launch from Mistral", "Voice agent SDK launch from ElevenLabs"), false);
});

test("a launch without a version is one story: the name it opens with, then the launch", () => {
  assert.equal(same("Gemini Helium launch announced, available today", "Gemini Helium model launch delivers 2x faster coding turns"), true);
  assert.equal(same("Gemini Helium rolls out for users, devs, enterprises", "Gemini Helium released, scores 55 on AI Index"), true);
});

test("a versioned name counts only as the headline's subject, with the name after its version", () => {
  // A tool release that mentions the model is not the model's release.
  assert.equal(same("zml/llmd 20261029.0 release with Mistral Large 4, GLM 5.2/5.3, LFM 3", "Mistral Large 4 open weights release, 1.05T params"), false);
  assert.equal(same("Everycut video editor launched with Fable 5.2", "Claude Fable 5.2 & Mythos 5.2 launch, extra resets"), false);
  // Two models that share a family number are two launches.
  assert.equal(same("Gemini 4 Carbon launch, #1 on Artificial Analysis index", "Gemini 4 Neon launch available on Google AI Studio"), false);
});

test("the timeline lists a release once, on the day it shipped", () => {
  const { buildPages } = require("../src/services/kbTopics");
  const r = (title, date, i) => ({ title, date, category: "AI Developer Tools", briefing: `https://github.com/Drix10/ai-resources/blob/main/AI%20Developer%20Tools/resources-${i}.md`, summary: "", url: "" });
  const rows = [
    r("Opus 5.6 released on Sunra – new AI model launch", "2026-12-22", 3),
    r("Opus 5.6 release – new version smarter at coding", "2026-12-21", 2),
    r("Claude Opus 5.6 and Claude Sonnet 5.6 released", "2026-12-21", 1),
  ];
  const timeline = JSON.parse(buildPages(rows).find((f) => f.path === "blog/lib/topics.json").content).timeline;
  const opus = timeline.filter((t) => /Opus 5\.6/.test(t.title));
  assert.equal(opus.length, 1);
  assert.equal(opus[0].date, "2026-12-21");
});

test("hyphenated versions count, and the variant after a version keeps two models apart", () => {
  assert.equal(same("GPT-6.2 Cyber launch with 82.7% ACE benchmark", "GPT-6.2 Cyber released for security teams"), true);
  assert.equal(same("GPT-6.2 Sol released in Chat tab", "GPT-6.3 Astra released in Chat tab"), false);
  assert.equal(same("Gemini 3 Flash released today", "Gemini 3 Pro released today"), false);
});
