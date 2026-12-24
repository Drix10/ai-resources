require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const TwitterService = require("../src/services/twitter");
const helpers = require("../src/utils/helpers");

for (const t of helpers.logger.transports) t.silent = true;
const { readBackTo, loadListReads } = TwitterService.__test;

const HOUR = 3600000;
const idAt = (ms) => ((BigInt(Math.round(ms)) - 1288834974657n) << 22n).toString();
const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), "x-reads-test-"));
const words = (n, seed) => Array.from({ length: n }, (_, i) => `${seed}${i}`).join(" ") + " with benchmarks on GPUs";
const post = (id) => ({
  tweetId: id, url: `https://x.com/u/status/${id}`, timestamp: "", text: words(35, `w${id}x`), mainText: "x",
  links: [], images: [], truncated: false, isAd: false, isReply: false,
});

// A list that loads `perScroll` more posts every `stepsPerLoad` scrolls, like X's timeline (tall posts take
// several steps); counts the reads. The end check is true once every post is on screen.
function scrollingDriver(posts, perScroll = 8, stepsPerLoad = 1) {
  let shown = perScroll;
  let steps = 0;
  const driver = {
    reads: 0,
    wait: async () => true,
    executeScript: async (script) => {
      if (typeof script === "function") { driver.reads++; return posts.slice(Math.max(0, shown - perScroll * 2), shown); }
      if (String(script).includes("scrollHeight")) return shown >= posts.length;
      if (++steps % stepsPerLoad === 0) shown += perScroll; // the scroll
      return undefined;
    },
  };
  return driver;
}

test("readBackTo: the last read less an hour, else 36 hours back", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  assert.equal(readBackTo("2026-12-19T12:00:00.000Z", now), Date.parse("2026-12-19T11:00:00Z"));
  assert.equal(readBackTo(null, now), now - 36 * HOUR);
  assert.equal(readBackTo("not a date", now), now - 36 * HOUR);
});

test("a list is read past the old 40-post cap, back to its last read, and no further", async () => {
  const dir = tmpDir();
  try {
    const service = new TwitterService({ storePath: path.join(dir, "ids.json") });
    const now = Date.now();
    // 90 posts in the 20 h since the last read, then 60 from before it.
    const since = Array.from({ length: 90 }, (_, i) => post(idAt(now - (i + 1) * 13 * 60000)));
    const before = Array.from({ length: 60 }, (_, i) => post(idAt(now - 21 * HOUR - i * 60000)));
    // The busiest post of the window sits at position 81, far past where the old 40-post read stopped;
    // an even busier one sits well before the last read, where the read must not go.
    since[80].likes = 5000;
    before[40].likes = 100000;
    service.driver = scrollingDriver([...since, ...before]);
    const lastRead = new Date(now - 20 * HOUR).toISOString();
    const ids = (await service.findContent("AI Developer Tools", { lastRead })).map((c) => c.tweets[0].tweetId);
    assert.equal(ids.length, 16);
    assert.equal(ids[0], since[80].tweetId, "the busiest post of the whole window is picked first");
    assert.ok(!ids.includes(before[40].tweetId), "the read stopped at the last read");
    assert.ok(service.driver.reads * 8 < 90 + 40, `stopped soon after the last read (${service.driver.reads} reads)`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a read is remembered only when the folder is confirmed, and is used next time", async () => {
  const dir = tmpDir();
  try {
    const service = new TwitterService({ storePath: path.join(dir, "ids.json") });
    const readsFile = service.listReadsPath;
    assert.equal(path.dirname(readsFile), dir, "kept next to the published-ID store");
    const folder = { name: "AI Developer Tools", lists: ["111", "222"] };

    const read = (startedAt, backTo, complete = true) => ({ startedAt: Date.parse(startedAt), backTo: Date.parse(backTo), complete });

    // Read but not settled (the folder failed): nothing is saved, the next run reads back further.
    service.pendingReads.set("111", read("2026-12-20T06:00:00Z", "2026-12-18T18:00:00Z"));
    assert.deepEqual(loadListReads(readsFile), {});

    service.confirmListRead(folder);
    assert.deepEqual(loadListReads(readsFile), { 111: "2026-12-20T06:00:00.000Z" });
    assert.equal(service.pendingReads.size, 0);

    // A second confirmation without a new read changes nothing; another list keeps its own time.
    service.confirmListRead(folder);
    service.pendingReads.set("222", read("2026-12-20T07:00:00Z", "2026-12-18T19:00:00Z"));
    service.confirmListRead(folder);
    assert.deepEqual(loadListReads(readsFile), { 111: "2026-12-20T06:00:00.000Z", 222: "2026-12-20T07:00:00.000Z" });

    // Held (too few posts): a list with a saved read keeps it ...
    service.pendingReads.set("111", read("2026-12-21T06:00:00Z", "2026-12-20T05:00:00Z"));
    service.holdListRead(folder);
    assert.equal(loadListReads(readsFile)[111], "2026-12-20T06:00:00.000Z");
    // ... and a first read saves its own start point, so the next run reads back to the same place.
    const fresh = { name: "Quiet list", lists: ["333"] };
    service.pendingReads.set("333", read("2026-12-21T06:00:00Z", "2026-12-19T18:00:00Z"));
    service.holdListRead(fresh);
    assert.equal(readBackTo(loadListReads(readsFile)[333]), Date.parse("2026-12-19T18:00:00Z"));

    // A read that stopped before the last one because X stopped loading is confirmed like a hold: the window
    // stays, so the unread stretch is read next run.
    service.pendingReads.set("111", read("2026-12-22T06:00:00Z", "2026-12-20T05:00:00Z", false));
    service.confirmListRead(folder);
    assert.equal(loadListReads(readsFile)[111], "2026-12-20T06:00:00.000Z");

    // Sources the writer lost to a transport error keep the window open back to the oldest of them.
    const lostAt = Date.parse("2026-12-21T20:00:00Z");
    service.pendingReads.set("111", read("2026-12-22T06:00:00Z", "2026-12-21T05:00:00Z"));
    service.confirmListRead(folder, { retryTweets: [{ tweets: [{ tweetId: idAt(lostAt) }], timestamp: "" }] });
    assert.equal(loadListReads(readsFile)[111], new Date(lostAt).toISOString());
    assert.ok(readBackTo(loadListReads(readsFile)[111]) <= lostAt, "the lost source is inside the next read");

    // A lost repost carries its original's (older) time: the window goes back no further than this read did.
    service.pendingReads.set("111", read("2026-12-23T06:00:00Z", "2026-12-22T05:00:00Z"));
    service.confirmListRead(folder, { retryTweets: [{ tweets: [{ tweetId: idAt(Date.parse("2026-12-01T00:00:00Z")) }] }] });
    assert.equal(readBackTo(loadListReads(readsFile)[111]), Date.parse("2026-12-22T05:00:00Z"));

    // A stalled read keeps its window, and still moves it back for an older lost source.
    fs.writeFileSync(readsFile, JSON.stringify({ 111: "2026-12-23T00:00:00.000Z" }));
    const lostEarly = Date.parse("2026-12-22T20:00:00Z");
    service.pendingReads.set("111", read("2026-12-24T06:00:00Z", "2026-12-22T18:00:00Z", false));
    service.confirmListRead(folder, { retryTweets: [{ tweets: [{ tweetId: idAt(lostEarly) }] }] });
    assert.equal(loadListReads(readsFile)[111], new Date(lostEarly).toISOString());

    // An unreadable file means one wider read, never a crash.
    fs.writeFileSync(readsFile, "{not json");
    assert.deepEqual(loadListReads(readsFile), {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a list that stops loading before the last read is reported as an incomplete read", async () => {
  const dir = tmpDir();
  try {
    const service = new TwitterService({ storePath: path.join(dir, "ids.json") });
    const now = Date.now();
    // 90 posts since the last read, but X never shows more than the first 24 (it stalls).
    const since = Array.from({ length: 90 }, (_, i) => post(idAt(now - (i + 1) * 13 * 60000)));
    const shown = since.slice(0, 24);
    service.driver = { wait: async () => true, executeScript: async (s) => (typeof s === "function" ? shown : String(s).includes("scrollHeight") ? true : undefined) };
    await service.findContent("AI Developer Tools", { lastRead: new Date(now - 20 * HOUR).toISOString() });
    assert.equal(service.lastReadComplete, false);

    // A read that reaches the last read is complete.
    service.driver = scrollingDriver([...since, ...Array.from({ length: 30 }, (_, i) => post(idAt(now - 21 * HOUR - i * 60000)))]);
    await service.findContent("AI Companies and Ventures", { lastRead: new Date(now - 20 * HOUR).toISOString() });
    assert.equal(service.lastReadComplete, true);

    // A capped read counts as complete: a reread starts from the newest posts and would hit the cap again.
    const busy = Array.from({ length: 300 }, (_, i) => post(idAt(now - (i + 1) * 4 * 60000)));
    service.driver = scrollingDriver(busy, 24);
    await service.findContent("AI Developer Tools", { lastRead: new Date(now - 22 * HOUR).toISOString() });
    assert.equal(service.lastReadComplete, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("fetchTweets reads a list back to its saved read and keeps the read pending until cron settles it", async () => {
  const dir = tmpDir();
  try {
    const service = new TwitterService({ storePath: path.join(dir, "ids.json") });
    fs.writeFileSync(service.listReadsPath, JSON.stringify({ 555: "2026-12-19T06:00:00.000Z" }));
    let asked = null;
    Object.assign(service, {
      ensureDriverConnected: async () => {},
      ensureTab: async () => {},
      checkRateLimit: async () => {},
      openList: async () => {},
      findContent: async (name, opts) => { asked = opts; service.lastReadComplete = true; return []; },
    });
    await service.fetchTweets({ folder: { name: "F", lists: ["555"] }, maxRetries: 1, reinitializeOnFailure: false });
    assert.equal(asked.lastRead, "2026-12-19T06:00:00.000Z", "the saved read reaches findContent");
    const pending = service.pendingReads.get("555");
    assert.equal(pending.complete, true);
    assert.equal(pending.backTo, readBackTo("2026-12-19T06:00:00.000Z"));
    assert.deepEqual(loadListReads(service.listReadsPath), { 555: "2026-12-19T06:00:00.000Z" }, "nothing saved before cron settles it");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("tall posts that take several steps each do not end the read before the end of the timeline", async () => {
  const dir = tmpDir();
  try {
    const service = new TwitterService({ storePath: path.join(dir, "ids.json") });
    const now = Date.now();
    // Four more posts on screen every 10th step: nine steps in a row with nothing new, mid-page.
    const since = Array.from({ length: 4 }, (_, i) => post(idAt(now - (i + 1) * 13 * 60000)));
    const before = Array.from({ length: 12 }, (_, i) => post(idAt(now - 21 * HOUR - i * 60000)));
    const driver = scrollingDriver([...since, ...before], 4, 10);
    service.driver = driver;
    await service.findContent("AI Developer Tools", { lastRead: new Date(now - 20 * HOUR).toISOString() });
    assert.equal(service.lastReadComplete, true, "read back to the last read");
    assert.ok(driver.reads < 60, "by reaching it, not by the scroll cap");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
