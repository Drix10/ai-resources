require("./_env"); // isolated even when run on its own
// Only articles with a blog page are queued: this suite's own blog address, set before config loads.
process.env.CANONICAL_BASE_URL = "https://blog.example.com";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const config = require("../config");
const syndication = require("../src/services/syndication");

// Every test gets its own queue file and a fake fetch: nothing here reaches DEV.to or the blog.
const BLOG = config.syndication.canonicalBaseUrl;
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function withQueue({ live = () => true, devto, keyOk = () => true }, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "synd-queue-"));
  const saved = { fetch: global.fetch, key: config.syndication.devto.apiKey, delay: syndication.RATE_LIMIT_DELAY_MS, env: process.env.SYNDICATION_QUEUE_PATH };
  const posts = [];
  process.env.SYNDICATION_QUEUE_PATH = path.join(dir, "data", "syndication-queue.json");
  config.syndication.devto.apiKey = "test-key";
  syndication.RATE_LIMIT_DELAY_MS = 0;
  syndication._blockedUntil = 0;
  global.fetch = async (url, opts = {}) => {
    if (String(url).startsWith(BLOG)) {
      const l = live(String(url), opts.method); // true/false, an HTTP status, or an Error to throw
      if (l instanceof Error) throw l;
      return new Response(null, { status: typeof l === "number" ? l : l ? 200 : 404 });
    }
    if (String(url) === "https://dev.to/api/users/me") return keyOk() ? json(200, { id: 1 }) : json(401, { error: "unauthorized" });
    if (String(url) === "https://dev.to/api/articles") {
      const body = JSON.parse(opts.body);
      posts.push(body.article);
      return devto(body.article, posts.length);
    }
    throw new Error(`unexpected network call to ${url}`);
  };
  try {
    return await fn({ posts, file: process.env.SYNDICATION_QUEUE_PATH });
  } finally {
    global.fetch = saved.fetch;
    config.syndication.devto.apiKey = saved.key;
    syndication.RATE_LIMIT_DELAY_MS = saved.delay;
    syndication._blockedUntil = 0;
    if (saved.env === undefined) delete process.env.SYNDICATION_QUEUE_PATH; else process.env.SYNDICATION_QUEUE_PATH = saved.env;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const queueOne = (n, folder = "AI Agents") => syndication.queueMarkdownArticle({
  title: `${folder} #${n}`,
  markdown: `### 🚀 Article number ${n}\n\nBody text for article ${n}.`,
  tags: ["aiagents"],
  category: folder,
  relativePath: `${folder}/resources-${String(n).padStart(3, "0")}.md`,
  seoSlug: `article-${n}`,
});
const items = (file) => JSON.parse(fs.readFileSync(file, "utf8")).items;

test("queueing records the article on disk and never posts", async () => {
  await withQueue({ devto: () => assert.fail("must not post while queueing") }, async ({ posts, file }) => {
    const item = await queueOne(1);
    assert.equal(item.status, "pending");
    assert.equal(item.canonicalUrl, `${BLOG}/articles/ai-agents/article-1`);
    await queueOne(1); // same canonical: one record
    assert.equal(Object.keys(items(file)).length, 1);
    assert.equal(posts.length, 0);
    assert.match(items(file)[item.canonicalUrl].markdown, /Read More & Connect/);
  });
});

test("an item whose canonical page is not live stays pending, then posts once it is", async () => {
  let deployed = false;
  await withQueue({ live: () => deployed, devto: () => json(201, { url: "https://dev.to/x/1", id: 1 }) }, async ({ posts, file }) => {
    const { canonicalUrl } = await queueOne(1);
    const first = await syndication.processQueue();
    assert.equal(first.notLive, 1);
    assert.equal(posts.length, 0, "nothing posted before the blog page exists");
    assert.equal(items(file)[canonicalUrl].status, "pending");
    deployed = true;
    const second = await syndication.processQueue();
    assert.equal(second.posted, 1);
    assert.equal(posts[0].canonical_url, canonicalUrl);
    const done = items(file)[canonicalUrl];
    assert.equal(done.status, "done");
    assert.equal(done.markdown, undefined, "body dropped once posted");
    assert.equal((await syndication.processQueue()).posted, 0, "never posted twice");
  });
});

test("a 429 pauses the queue and keeps every remaining item pending", async () => {
  await withQueue({ devto: () => json(429, { error: "Rate limit reached" }) }, async ({ posts, file }) => {
    for (const n of [1, 2, 3]) await queueOne(n);
    // The in-request backoff waits are real seconds; answer 429 only once per request here.
    const orig = syndication.publishToDevTo;
    syndication.publishToDevTo = async () => ({ success: false, platform: "devto", status: 429, error: "DEV.to returned HTTP 429" });
    try {
      const summary = await syndication.processQueue();
      assert.equal(summary.paused, true);
    } finally { syndication.publishToDevTo = orig; }
    const all = Object.values(items(file));
    assert.equal(all.length, 3);
    assert.ok(all.every((it) => it.status === "pending" && !it.attempts), "nothing dropped or charged an attempt");
    assert.equal(posts.length, 0);
  });
});

test("a tripped breaker stops the pass without touching the rest", async () => {
  await withQueue({ devto: () => json(401, { error: "unauthorized" }) }, async ({ posts, file }) => {
    for (const n of [1, 2]) await queueOne(n);
    const summary = await syndication.processQueue();
    assert.equal(summary.paused, true);
    assert.equal(posts.length, 1, "one request, then the breaker holds the rest");
    assert.ok(Object.values(items(file)).every((it) => it.status === "pending"));
  });
});

test("a rejected DEV.to key logs one startup warning, posts nothing, and keeps the queue intact", async () => {
  const { logger } = require("../src/utils/helpers");
  const warn = logger.warn;
  const warnings = [];
  logger.warn = (m, ...rest) => { warnings.push(String(m)); return warn.call(logger, m, ...rest); };
  try {
    await withQueue({ keyOk: () => false, devto: () => assert.fail("must not post with a rejected key") }, async ({ posts, file }) => {
      const { canonicalUrl } = await queueOne(1);
      await queueOne(2);
      const summary = await syndication.processQueue();
      assert.equal(summary.paused, true);
      assert.equal(posts.length, 0, "no article is sent");
      assert.equal(warnings.filter((w) => /DEVTO_API_KEY/.test(w)).length, 1, "one warning naming the setting");
      assert.equal(syndication._blockedUntil, 0, "the key check does not pause the channel for hours");
      assert.equal(Object.keys(items(file)).length, 2, "nothing queued is dropped");
      assert.ok(Object.values(items(file)).every((it) => it.status === "pending"));
      assert.equal(items(file)[canonicalUrl].attempts, 0, "no post attempt is counted against the article");
    });
  } finally {
    logger.warn = warn;
  }
});

test("only 'has already been taken' counts as a duplicate; any other 422 is a failure, retried up to 3 times", async () => {
  await withQueue({ devto: (a) => (a.canonical_url.endsWith("article-1") ? json(422, { error: "Canonical url has already been taken", status: 422 }) : json(422, { error: "Canonical url is invalid", status: 422 })) }, async ({ file }) => {
    const dup = await queueOne(1);
    const bad = await queueOne(2);
    const s1 = await syndication.processQueue();
    assert.equal(s1.duplicates, 1);
    assert.equal(s1.retrying, 1);
    assert.equal(items(file)[dup.canonicalUrl].status, "done");
    assert.equal(items(file)[bad.canonicalUrl].status, "pending");
    assert.equal(items(file)[bad.canonicalUrl].attempts, 1);
    await syndication.processQueue();
    const s3 = await syndication.processQueue();
    assert.equal(s3.failed, 1);
    assert.equal(items(file)[bad.canonicalUrl].status, "failed");
    assert.equal(items(file)[bad.canonicalUrl].attempts, 3);
    assert.match(items(file)[bad.canonicalUrl].lastError, /invalid/);
    assert.equal(items(file)[bad.canonicalUrl].markdown, undefined, "a failed item keeps no body");
  });
});

test("finished items are dropped after 30 days; pending ones stay whatever their age", async () => {
  await withQueue({ live: () => false, devto: () => assert.fail("nothing is live") }, async ({ file }) => {
    for (const n of [1, 2, 3, 4]) await queueOne(n);
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const urls = Object.keys(raw.items);
    const old = new Date(Date.now() - 31 * 24 * 3600 * 1000).toISOString();
    const recent = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
    Object.assign(raw.items[urls[0]], { status: "done", updatedAt: old });
    Object.assign(raw.items[urls[1]], { status: "failed", updatedAt: recent });
    Object.assign(raw.items[urls[2]], { status: "done", updatedAt: recent });
    Object.assign(raw.items[urls[3]], { createdAt: recent, updatedAt: old });
    fs.writeFileSync(file, JSON.stringify(raw));
    await syndication.processQueue();
    const after = items(file);
    assert.deepEqual(Object.keys(after).sort(), urls.slice(1).sort(), "only the old finished item is gone");
    assert.equal(after[urls[1]].markdown, undefined, "a failed item keeps no body");
    assert.ok(after[urls[2]].markdown && after[urls[3]].markdown);
  });
});

test("an item past the wait fails only on a 404 or 410, never on a 5xx or a network error", async () => {
  const answers = { 1: 503, 2: new Error("ECONNRESET"), 3: 404, 4: 410 };
  const n = (url) => Number(url.match(/article-(\d+)/)[1]);
  await withQueue({ live: (url) => answers[n(url)], devto: () => assert.fail("nothing is live") }, async ({ file }) => {
    for (const k of [1, 2, 3, 4]) await queueOne(k);
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const old = new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString();
    for (const item of Object.values(raw.items)) item.createdAt = old;
    fs.writeFileSync(file, JSON.stringify(raw));
    const summary = await syndication.processQueue();
    assert.equal(summary.failed, 2);
    const status = Object.fromEntries(Object.values(items(file)).map((it) => [n(it.canonicalUrl), it.status]));
    assert.deepEqual(status, { 1: "pending", 2: "pending", 3: "failed", 4: "failed" });
    assert.ok(Object.values(items(file)).filter((it) => it.status === "pending").every((it) => it.markdown), "a waiting item keeps its body");
  });
});

test("maxItems bounds the posts per pass; the queue survives a restart (fresh read from disk)", async () => {
  await withQueue({ devto: (a, n) => json(201, { url: `https://dev.to/x/${n}`, id: n }) }, async ({ posts, file }) => {
    for (const n of [1, 2, 3]) await queueOne(n);
    assert.equal((await syndication.processQueue({ maxItems: 2 })).posted, 2);
    const raw = items(file);
    assert.deepEqual(Object.values(raw).map((it) => it.status), ["done", "done", "pending"], "oldest first");
    assert.equal((await syndication.processQueue()).posted, 1);
    assert.equal(posts.length, 3);
  });
});

test("DEVTO_AUTO_PUBLISH still decides draft vs published", async () => {
  const saved = config.syndication.devto.enabled;
  try {
    for (const enabled of [false, true]) {
      config.syndication.devto.enabled = enabled;
      await withQueue({ devto: (a, n) => json(201, { url: `https://dev.to/x/${n}`, id: n }) }, async ({ posts }) => {
        await queueOne(1);
        await syndication.processQueue();
        assert.equal(posts[0].published, enabled);
      });
    }
  } finally { config.syndication.devto.enabled = saved; }
});

test("a corrupt queue file is set aside, not silently overwritten", async () => {
  await withQueue({ devto: () => json(201, { url: "https://dev.to/x/1", id: 1 }) }, async ({ file }) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "{ not json");
    await queueOne(1);
    assert.equal(Object.keys(items(file)).length, 1);
    assert.ok(fs.readdirSync(path.dirname(file)).some((f) => f.includes(".corrupt-")), "damaged file kept beside the new queue");
  });
});

test("without a DEV.to key nothing is queued and processQueue is a no-op", async () => {
  await withQueue({ devto: () => assert.fail("no key, no post") }, async ({ file }) => {
    config.syndication.devto.apiKey = "";
    assert.equal(await queueOne(1), null);
    assert.equal(fs.existsSync(file), false);
    assert.deepEqual(await syndication.processQueue(), { posted: 0, duplicates: 0, notLive: 0, failed: 0, retrying: 0, paused: false });
  });
});

test("DEV.to tags are ones readers follow: ai, up to two topical tags (technology when none fits), news", () => {
  assert.deepEqual(syndication.topicTags("AI Developer Tools"), ["ai", "programming", "news"]);
  assert.deepEqual(syndication.topicTags("Cybersecurity and Tech"), ["ai", "security", "news"]);
  assert.deepEqual(syndication.topicTags("AR VR Companies and Development"), ["ai", "vr", "startup", "news"]);
  assert.deepEqual(syndication.topicTags("Tech VIPs"), ["ai", "technology", "news"]);
  assert.deepEqual(syndication.topicTags(""), ["ai", "technology", "news"]);
  for (const tag of syndication.topicTags("PR and Communications")) assert.match(tag, /^[a-z0-9]{2,20}$/);
});
