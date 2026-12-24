require("./_env");
const test = require("node:test");
const assert = require("node:assert/strict");
const { isRelease } = require("../src/services/kbTopics");

const release = (title) => isRelease({ title });

test("a release word inside a note, a date or a count is not a release", () => {
  assert.equal(release("PyTorch 2.16 Release Q&A livestream announced"), false);
  assert.equal(release("CE.SDK v1.88 Release Notes – New Pen Tool and Variables Panel"), false);
  assert.equal(release("Opus 5.6 release schedule for January 2027"), false);
  assert.equal(release("Bee v2.8.4 moves to Monday, December 14 release"), false);
  assert.equal(release("Qwen 4 27b release date announced for November 9"), false);
  assert.equal(release("GPT-6.3 Astra reaches 9% AI spend, ranks #11 in 2026 releases"), false);
});

test("a lab named only after the release word is the object of the release, not its subject", () => {
  assert.equal(release("Polymarket launches pricing for Nvidia H100 to 2028"), false);
});

test("a versioned name or the lab before the release word still counts, passive or not", () => {
  assert.equal(release("GR00T 2 released by NVIDIA"), true);
  assert.equal(release("OpenAI releases GPT-6.3"), true);
  assert.equal(release("Anthropic launches Claude Opus 5.5"), true);
  assert.equal(release("Opus 5.6 release – new version smarter at coding"), true);
  assert.equal(release("Clairic released on HuggingFace by Cloudflare"), true);
});

test("a count of releases is not a release, and a lab named first keeps its release whatever follows", () => {
  // No year before it: only the count rule rejects this one.
  assert.equal(release("Qwen 4 tops 12 releases on the open leaderboard"), false);
  // OpenAI comes first: the release is OpenAI's, even with another lab after "for".
  assert.equal(release("OpenAI launches GPT-6.3 for Microsoft Azure customers"), true);
});

test("a product after a release verb is not a note, and a model's version is not a count", () => {
  assert.equal(release("Google introduces Notes in Gemini 4 for Workspace"), true);
  assert.equal(release("Llama 4 releases today with open weights from Meta"), true);
  assert.equal(release("Qwen 3 releases new open models"), true);
  // The nouns still take a note: "Release Notes", "launch date".
  assert.equal(release("Gemini 4 launch date set for May 20"), false);
});
