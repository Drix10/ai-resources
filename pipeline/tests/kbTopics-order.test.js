require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const helpers = require("../src/utils/helpers");
const kb = require("../src/services/kbTopics");

for (const t of helpers.logger.transports) t.silent = true;

const row = (overrides) => ({
  date: "2026-10-26",
  digest_number: 5,
  category: "AI Developer Tools",
  title: "Anthropic releases Claude 5.5",
  text: "Anthropic released Claude 5.5 today.",
  github_url: "https://github.com/test-owner/test-repo/blob/main/digest.md",
  anchor: "entry",
  ...overrides,
});

test("buildPages output is identical regardless of input order for same-day same-digest ties", () => {
  const rowsA = [
    row({ category: "Tech VIPs", title: "Anthropic releases Claude 5.5", anchor: "vip-claude" }),
    row({ category: "AI Developer Tools", title: "Anthropic releases Claude 5.5", anchor: "dev-claude" }),
    row({ category: "Tech VIPs", title: "OpenAI launches GPT 6.0", anchor: "vip-gpt" }),
    row({ category: "AI Developer Tools", title: "OpenAI ships Codex 2.0", anchor: "dev-codex" }),
  ];
  const rowsB = [rowsA[3], rowsA[1], rowsA[2], rowsA[0]];

  const pagesA = Object.fromEntries(kb.buildPages(rowsA).map((f) => [f.path, f.content]));
  const pagesB = Object.fromEntries(kb.buildPages(rowsB).map((f) => [f.path, f.content]));

  assert.deepEqual(pagesA, pagesB);
  assert.ok(pagesA["topics/anthropic.md"].includes("#dev-claude"));
});

test("rows that tie on date, digest, category and title still keep one fixed order (by their link)", () => {
  // Same headline twice in one digest (e.g. a "(Continued)" section); only one names OpenAI in its opening paragraph.
  const rows = [
    row({ title: "Model update", anchor: "model-update", text: "OpenAI released GPT 6.1 today." }),
    row({ title: "Model update", anchor: "model-update-1", text: "A lab released a new model." }),
  ];
  const page = (r) => kb.buildPages(r).find((f) => f.path === "topics/openai.md").content;
  assert.equal(page(rows), page([...rows].reverse()));
});
