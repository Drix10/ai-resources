require("./_env");
const test = require("node:test");
const assert = require("node:assert/strict");
const llm = require("../src/services/llm");

const post = "Google launched Gemini 3 with a 1 million token context window. Google released the model today in 3 regions. Two models are available.";
const check = (summary, source = post) => llm.validateArticle({
  emoji: "🚀",
  value: 4,
  title: "Google released the model",
  summary,
  points: [{ label: "Release", text: "Google released the model today." }],
}, source);

test("the word after a grounded model version is not a counted noun", () => {
  assert.deepEqual(check("The Gemini 3 model has a 1 million token context window. Google released it today in 3 regions."), []);
  assert.deepEqual(check("Google released Gemini 3 today. The model has a 1 million token context window in 3 regions."), []);
});

test("a capitalized model name can also be a dictionary word", () => {
  const source = post.replaceAll("Gemini 3", "Llama 3");
  assert.deepEqual(check("The Llama 3 model has a 1 million token context window. Google released it today in 3 regions.", source), []);
});

test("the same number used as a count still needs its own noun", () => {
  const errors = check("Google released Gemini 3 today in 3 models. The model has a 1 million token context window.");
  assert.match(errors.join(" | "), /"3 models" does not match the post/);
});

test("a thousands separator before the model does not move the exemption", () => {
  const source = "Google tested 1,000 prompts. " + post;
  assert.deepEqual(check("Google tested 1,000 prompts. The Gemini 3 model has a 1 million token context window.", source), []);
});

test("an ordinary word before a count does not make it a version", () => {
  const source = "Google used 3 regions. Two models were available. Google released the model today.";
  assert.match(check("Google used 3 models. Two regions were available. Google released the model today after the test.", source).join(" | "), /"3 models" does not match the post/);
  // Capitalised only because it starts a sentence: still an ordinary word, in the article or in the post.
  assert.match(check("Used 3 models. Two regions were available. Google released the model today after the test.", source).join(" | "), /"3 models" does not match the post/);
  const startsPost = "Used 3 regions. Two models were available. Google released the model today.";
  assert.match(check("Used 3 models. Two regions were available. Google released the model today after the test.", startsPost).join(" | "), /"3 models" does not match the post/);
});

test("a dictionary-word model name that starts the post's sentence still counts when the article names it mid-sentence", () => {
  const source = "Llama 3 has a 1 million token context window. Google released the model today in 3 regions. Two models are available.";
  assert.deepEqual(check("The Llama 3 model has a 1 million token context window. Google released it today in 3 regions.", source), []);
});

test("a model name the post gives counts even at the start of an article sentence", () => {
  assert.deepEqual(check("Gemini 3 model has a 1 million token context window. Google released it today in 3 regions."), []);
});
