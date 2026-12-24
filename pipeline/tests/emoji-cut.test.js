require("./_env");
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { rebuildBlogIndex } = require("../src/utils/helpers");

// A cut that lands inside an emoji left a lone surrogate (\ud83d) in articles-index.json,
// which Turbopack (Next 16) refuses to load as JSON.
test("the blog index never holds half an emoji where a title or keyword cut lands", () => {
  const blog = process.env.BLOG_DIR;
  fs.mkdirSync(path.join(blog, "content", "Cat"), { recursive: true });
  fs.mkdirSync(path.join(blog, "lib"), { recursive: true });
  const title = "T".repeat(119) + "🚀 rest of the title";
  const head = `# Digest\n\n### ${title}\n\n`;
  const para = "This paragraph is long enough to be the item summary for the digest. ";
  let content = head + para;
  content += "x".repeat(599 - content.length) + "🚀 tail after the keyword cut.\n";
  assert.strictEqual(content.charCodeAt(599), 0xd83d, "the 600-character keyword cut splits the emoji");
  fs.writeFileSync(path.join(blog, "content", "Cat", "resources-001.md"), content);

  rebuildBlogIndex();
  const raw = fs.readFileSync(path.join(blog, "lib", "articles-index.json"), "utf8");
  assert.doesNotMatch(raw, /\\ud[89ab][0-9a-f]{2}(?!\\ud[c-f])/i, "no lone high surrogate is written");
  const [article] = JSON.parse(raw).articles;
  assert.strictEqual(article.items[0], "T".repeat(119), "the title cut drops the stranded half, not the text");
  assert.ok(!article.searchKeywords.includes("�"), "and puts no replacement character in its place");
});
