require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const github = require("../src/services/github");
const config = require("../config");
const helpers = require("../src/utils/helpers");
for (const t of helpers.logger.transports) t.silent = true;

const { digestHeadlines, renderCategorySection, tableCell, readmeFooter, README_CATEGORIES_HEADING } = github.readme;
const README_FOOTER = readmeFooter("Drix10", "ai-resources");

const digest = [
  "### 🤖 Nemotron 3.5 Super VL runs at 500+ tokens/sec",
  "",
  "Body text.",
  "",
  "### 💡 GPT-6.1 Sol uses 53% fewer credits",
  "### 🚀 [Bito] adds <Bitbucket> review",
  "### 🧠 A fourth headline",
  "### Read More & Connect",
].join("\n");

test("digest headlines drop the leading emoji and stop at three", () => {
  assert.deepEqual(digestHeadlines(digest), [
    "Nemotron 3.5 Super VL runs at 500+ tokens/sec",
    "GPT-6.1 Sol uses 53% fewer credits",
    "[Bito] adds <Bitbucket> review",
  ]);
  assert.deepEqual(digestHeadlines(""), []);
  assert.deepEqual(digestHeadlines("### One\n### Read More & Connect"), ["One"]);
});

test("a category row links the folder, counts the digests and links the newest headline", () => {
  const files = [{ name: "resources-012.md", number: 12, url: "https://x/12" }, { name: "resources-011.md", number: 11, url: "https://x/11" }];
  const out = renderCategorySection({ name: "AI Developer Tools" }, files, digestHeadlines(digest));
  assert.match(out, /^\| \[AI Developer Tools\]\(AI%20Developer%20Tools\/\) \| 2 \| \[Nemotron 3\.5 Super VL runs at 500\+ tokens\/sec\]\(https:\/\/x\/12\)/);
  assert.ok(out.endsWith(" |\n") && out.split("\n").length === 2, "exactly one row");
  assert.equal(renderCategorySection({ name: "Empty" }, []), "| [Empty](Empty/) | 0 | No resources yet |\n");
  assert.match(renderCategorySection({ name: "A" }, files, []), /\[Digest #012\]\(https:\/\/x\/12\)/);
});

test("table cells escape pipes, brackets and HTML so a row stays one row", () => {
  assert.equal(tableCell("[Bito] adds <Bitbucket> | GitLab"), "Bito adds &lt;Bitbucket> \\| GitLab");
  const row = renderCategorySection({ name: "A" }, [{ number: 1, url: "https://x/1" }], ["Llama | Qwen [beta]"]);
  assert.equal(row.split(" | ").length, 3, "the escaped pipe does not add a column");
});

test("the category index totals the digests and opens the table", () => {
  const out = github.readme.renderCategoryIndex([{ name: "Devs, Designers, DevRel", count: 1200 }, { name: "AR VR Companies and Development", count: 3 }]);
  assert.match(out, /^\*\*1,203 digests in 2 categories\.\*\*/);
  assert.ok(out.endsWith("| Category | Digests | Newest briefing |\n| --- | ---: | --- |\n"));
});

test("the README keeps the owner's text, rebuilds the list and ends with the footer once", async () => {
  const owner = "Drix10";
  const repo = "ai-resources";
  const head = "# AI Resources\n\nOwner text.\n\n";
  let readme = `${head}${README_CATEGORIES_HEADING}\n\n### Old\n\nstale\n${README_FOOTER}`;
  const files = { "AI Developer Tools/resources-001.md": "### 🤖 Old one", "AI Developer Tools/resources-002.md": digest };
  const b64 = (t) => Buffer.from(t).toString("base64");
  let commits = 0;
  github.octokit = {
    repos: {
      getContent: async ({ path }) => {
        if (path === "README.md") return { data: { encoding: "base64", content: b64(readme), sha: "r1" } };
        if (files[path]) return { data: { encoding: "base64", content: b64(files[path]) } };
        const inFolder = Object.keys(files).filter((k) => k.startsWith(`${path}/`)).map((k) => ({ name: k.slice(path.length + 1) }));
        if (inFolder.length) return { data: inFolder };
        if (path === "Broken") throw Object.assign(new Error("Server Error"), { status: 500 });
        throw Object.assign(new Error("Not Found"), { status: 404 });
      },
      createOrUpdateFileContents: async ({ content }) => {
        commits++;
        readme = Buffer.from(content, "base64").toString("utf8");
        return { data: { content: { sha: "r2" } } };
      },
    },
  };
  const folders = config.folders;
  config.folders = [{ name: "AI Developer Tools" }, { name: "Broken" }, { name: "Nothing Here" }];
  try {
    await github.updateReadmeWithNewFile(owner, repo);
    assert.equal(commits, 1);
    assert.ok(readme.startsWith(head + README_CATEGORIES_HEADING));
    assert.ok(!readme.includes("stale"));
    assert.match(readme, /\*\*2 digests in 3 categories\.\*\*/);
    // The table is one unbroken block: header, separator, then one row per folder, failed reads included.
    const table = readme.slice(readme.indexOf("| Category |")).split("\n\n")[0].split("\n");
    assert.equal(table.length, 5);
    assert.ok(table.every((line) => line.startsWith("| ")));
    assert.match(table[2], /\| 2 \| \[Nemotron 3\.5 Super VL runs at 500\+ tokens\/sec\]\(https:\/\/github\.com\/Drix10\/ai-resources\/blob\/main\/AI%20Developer%20Tools\/resources-002\.md\)/);
    assert.equal(table[3], "| Broken | – | Could not be read this run |");
    assert.equal(table[4], "| [Nothing Here](Nothing%20Here/) | 0 | No resources yet |");
    assert.ok(readme.endsWith(README_FOOTER));
    assert.equal(readme.split("Star the repo").length, 2, "footer appears once");
    await github.updateReadmeWithNewFile(owner, repo);
    assert.equal(commits, 1, "an unchanged README is not committed again");
  } finally {
    config.folders = folders;
  }
});

test("the README footer links the agent guide and never the private pipeline repo", () => {
  assert.ok(!README_FOOTER.includes("ai-resources-pipeline"), "no pipeline link");
  assert.ok(!README_FOOTER.includes("How it is built"));
  assert.ok(README_FOOTER.includes("[Use it from your AI agent](https://github.com/Drix10/ai-resources/blob/main/USE-WITH-AI.md)"));
  const blog = config.syndication.canonicalBaseUrl;
  if (blog) assert.ok(README_FOOTER.includes(`[RSS feed](${blog}/rss.xml)`), "blog and RSS links stay");
});
