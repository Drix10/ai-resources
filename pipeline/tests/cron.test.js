require("./_env"); // isolated even when run on its own
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// cron.js wires real services at require time: swap them for scripted fakes first.
const calls = [];
const state = { fetch: () => [], upload: (items) => items.map((it, i) => ({ ...it, url: `https://x/${it.queryName}/${i}`, content: "md" })), generate: (tweets) => ({ markdown: "# md", usedTweets: tweets.slice(0, 2) }) };
const stub = (rel, exports) => {
  const file = require.resolve(path.join(__dirname, "..", rel));
  require.cache[file] = { id: file, filename: file, loaded: true, exports };
};
// Every fake browser job holds its site for a moment; two jobs on one site at once are recorded.
const busy = {};
const overlaps = [];
const hold = async (site, ms = 5) => {
  if (busy[site]) overlaps.push(site);
  busy[site] = true;
  await new Promise((r) => setTimeout(r, ms));
  busy[site] = false;
};
class FakeTwitter {
  beginRun() { calls.push("beginRun"); }
  async init() { calls.push("init"); if (state.initFails) throw new Error("no X"); }
  async fetchTweets({ folder }) { calls.push(`fetch:${folder.name}`); await hold("x"); return state.fetch(folder); }
  markContentAsPublished(t) { calls.push(`mark:${t.length}`); return state.markOk ?? true; }
  persistProcessedIds() { calls.push("persist"); return state.persistOk ?? true; }
  confirmListRead(folder, { retryTweets = [] } = {}) { (state.confirmed ||= []).push(folder?.name); (state.retried ||= []).push(retryTweets.length); }
  holdListRead(folder) { (state.held ||= []).push(folder?.name); }
  cleanupScreenshots() {}
  async cleanup() { calls.push("x-cleanup"); }
}
stub("src/services/twitter.js", FakeTwitter);
// Like the real one, marks the batch through onCommitted the moment the commit lands.
const uploads = [];
stub("src/services/github.js", {
  uploadMarkdownBatch: async (items, repo, opts = {}) => {
    calls.push(`upload:${items.length}`);
    uploads.push(opts);
    const results = state.upload(items, opts);
    await opts.onCommitted?.(items);
    return results;
  },
  updateReadmeWithNewFile: async () => calls.push("readme"),
  finishRunBranches: async () => calls.push("merge-run"),
});
stub("src/services/llm.js", { beginRun: () => calls.push("llm-beginRun"), generateMarkdownBatched: async (tweets) => { await new Promise((r) => setTimeout(r, 5)); return state.generate(tweets); } });
// The weekly Hugging Face upload: scripted, with the options cron handed it.
const hfRuns = [];
stub("src/services/hfDataset.js", { runHfDataset: async (opts) => { calls.push("hf-dataset"); hfRuns.push(opts); if (state.hfFails) throw new Error("HF down"); return { skipped: "not due" }; } });
stub("src/services/kbTopics.js", { runKbTopics: async () => { calls.push("kb-topics"); if (state.topicsFail) throw new Error("topics down"); return { skipped: "not due" }; } });
stub("src/services/syndication.js", { processQueue: async () => { calls.push("syndication"); return null; } });
const config = require("../config");
config.folders = [{ name: "A" }, { name: "B" }, { name: "C" }, { name: "D" }];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cron-"));
const LOCK = path.join(dir, ".pipeline.lock");
process.env.PIPELINE_LOCK_PATH = LOCK; // read when cron.js loads
const cron = require("../src/services/cron");
// A test add-on shaped like a real one (README, "Add-ons"): an afterArticle job on one site and passes on
// others, switched by `flags`, each recording what it was handed.
const flags = { likes: true, x: true, reddit: true, hn: true };
const xPasses = [];
const redditPasses = [];
const hnPasses = [];
const addon = {
  afterArticle: { site: "linkedin", run: async (ctx) => { if (!flags.likes || ctx.halted()) return; calls.push("likes"); await hold("linkedin"); } },
  passes: (ctx) => [
    { name: "x", site: "x", on: () => flags.x && ctx.xReady(), run: async (c) => { calls.push("x-replies:regular"); xPasses.push(c); await hold("x"); } },
    { name: "x viral", site: "x", on: () => flags.x && ctx.xReady(), run: async (c) => { calls.push("x-replies:viral"); xPasses.push(c); await hold("x"); } },
    { name: "reddit", site: "reddit", on: () => flags.reddit, run: async (c) => { calls.push("reddit"); redditPasses.push(c); await hold("reddit", state.redditMs ?? 5); calls.push("reddit-done"); } },
    { name: "hn", site: "hn", on: () => flags.hn, run: async (c) => { calls.push("hn"); hnPasses.push(c); if (state.hnFails) throw new Error("HN down"); } },
  ],
  cleanup: async () => { calls.push("addon-cleanup"); if (state.cleanupFails) throw new Error("cleanup broke"); },
};
cron.useAddon(addon);
const helpers = require("../src/utils/helpers");
// The scripted failures log loudly; the assertions are what matter here.
for (const t of helpers.logger.transports) t.silent = true;

const tweets = (n) => Array.from({ length: n }, (_, i) => ({ id: String(i), tweetId: String(i) }));

test("a run commits, marks only the sources used, engages beside the articles and cleans up", { timeout: 60000 }, async () => {
  calls.length = 0;
  overlaps.length = 0;
  state.fetch = () => tweets(10);
  state.confirmed = [];
  const r = await cron.processAllFolders();
  assert.equal(r.ran, true);
  assert.equal(r.articles, 4);
  assert.equal(state.confirmed.length, 4, "each committed folder's list read is confirmed");
  assert.ok(calls.indexOf("beginRun") < calls.indexOf("init"), "the ID store is reloaded before X starts");
  assert.ok(calls.includes("llm-beginRun"));
  const marks = calls.filter((c) => c.startsWith("mark:"));
  assert.ok(marks.length === 4 && marks.every((c) => c === "mark:2"), "every committed item is marked, with only its usedTweets");
  assert.ok(calls.indexOf("init") < calls.indexOf("x-replies:regular"), "X replies wait for the X session");
  assert.ok(calls.indexOf("x-replies:regular") < calls.indexOf("x-replies:viral"), "the regular pass, then the viral one");
  assert.equal(calls.filter((c) => c === "likes").length, 4, "likes after every article");
  assert.deepEqual(overlaps, [], "never two browser jobs on one site at once");
  assert.ok(xPasses.every((c) => c.twitter instanceof FakeTwitter && typeof c.halted === "function"), "passes get cron's own X session");
  assert.ok(calls.includes("readme") && calls.includes("syndication"));
  assert.ok(calls.indexOf("merge-run") < calls.indexOf("hf-dataset") && calls.indexOf("hf-dataset") < calls.indexOf("syndication"), "the weekly dataset step follows the run-branch merge");
  assert.equal(calls.filter((c) => c === "hf-dataset").length, 1, "once per run");
  assert.ok(calls.indexOf("readme") < calls.indexOf("kb-topics") && calls.indexOf("kb-topics") < calls.lastIndexOf("merge-run"), "topic pages land on the run branch before its merge");
  assert.ok(calls.indexOf("merge-run") < calls.indexOf("init"), "an earlier run's leftover branch is merged before this run commits");
  assert.equal(typeof hfRuns[hfRuns.length - 1].shouldStop, "function", "it is handed the stop check");
  assert.ok(redditPasses.length && hnPasses.length, "every add-on pass ran");
  assert.ok(calls.includes("x-cleanup") && calls.includes("addon-cleanup"), "browsers released at the end of every run");
  assert.ok(!fs.existsSync(LOCK), "lock released");
});

test("a list read is confirmed when nothing new was there, and kept for the next run when too few posts were", { timeout: 60000 }, async () => {
  state.confirmed = [];
  state.fetch = () => tweets(0);
  await cron.processAllFolders();
  assert.equal(state.confirmed.length, 4, "an empty read is confirmed");
  state.confirmed = [];
  state.held = [];
  state.fetch = () => tweets(2);
  await cron.processAllFolders();
  assert.deepEqual(state.confirmed, [], "too few posts: the read is not confirmed, so they are read again with the next ones");
  assert.equal(state.held.length, 4, "and its window is held");
  state.fetch = () => [];
});

test("sources the writer lost to a transport error reach the read confirmation, with or without a file", { timeout: 60000 }, async () => {
  const generate = state.generate;
  state.fetch = () => tweets(10);
  try {
    state.retried = [];
    state.generate = (t) => ({ markdown: "# md", usedTweets: t.slice(0, 2), retryTweets: t.slice(2, 5) });
    await cron.processAllFolders();
    assert.deepEqual(state.retried, [3, 3, 3, 3], "committed: the lost sources keep the window open");
    state.retried = [];
    state.generate = (t) => { throw Object.assign(new Error("too few"), { code: "MARKDOWN_QUALITY_REJECTED", usedTweets: t.slice(0, 2), retryTweets: t.slice(2, 4) }); };
    await cron.processAllFolders();
    assert.deepEqual(state.retried, [2, 2, 2, 2], "no file: the same");
  } finally {
    state.generate = generate;
    state.fetch = () => [];
  }
});

test("three folder failures in a row end the X phase, and the rest of the run still happens", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = () => { throw new Error("getaddrinfo ENOTFOUND x.com"); };
  const r = await cron.processAllFolders();
  assert.equal(r.ran, true);
  assert.equal(calls.filter((c) => c.startsWith("fetch:")).length, 9, "3 folders x 3 attempts, then the breaker");
  assert.ok(!calls.includes("fetch:D"));
  assert.ok(calls.includes("readme"), "README update still runs");
});

test("X_UNAVAILABLE ends the X phase at once; an X init failure skips curation but not the run", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = () => { throw Object.assign(new Error("logged out"), { code: "X_UNAVAILABLE" }); };
  await cron.processAllFolders();
  assert.equal(calls.filter((c) => c.startsWith("fetch:")).length, 1);
  calls.length = 0;
  state.fetch = () => tweets(10);
  state.initFails = true;
  const r = await cron.processAllFolders();
  state.initFails = false;
  assert.equal(r.xReady, false);
  assert.equal(calls.filter((c) => c.startsWith("fetch:")).length, 0);
  assert.ok(!calls.some((c) => c.startsWith("x-replies:")), "no X replies without an X session");
  assert.ok(calls.includes("readme"));
  Object.assign(flags, { x: false, reddit: false, hn: false });
  calls.length = 0;
  await cron.processAllFolders();
  Object.assign(flags, { x: true, reddit: true, hn: true });
  assert.ok(!calls.includes("reddit") && !calls.includes("hn"), "a pass whose on() is false does not run");
  assert.ok(calls.some((c) => c.startsWith("upload:")) && !calls.some((c) => c.startsWith("x-replies:")));
});

test("a failing Hugging Face upload or topic build never fails the run", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = () => tweets(10);
  state.hfFails = true;
  state.topicsFail = true;
  try {
    const r = await cron.processAllFolders();
    assert.equal(r.ran, true);
    assert.ok(calls.includes("kb-topics") && calls.includes("merge-run"), "the run branch is still merged");
    assert.ok(calls.includes("hf-dataset") && calls.includes("syndication"), "the rest of the run still happens");
  } finally {
    state.hfFails = false;
    state.topicsFail = false;
  }
});

test("a failed GitHub batch is retried once at the end of the run", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = () => tweets(10);
  let first = true;
  state.upload = (items) => {
    if (first) { first = false; throw Object.assign(new Error("GitHub 502"), { prepared: "paths-of-attempt-1" }); }
    return items.map((it, i) => ({ ...it, url: `https://x/${i}`, content: "md" }));
  };
  uploads.length = 0;
  const r = await cron.processAllFolders();
  assert.equal(r.articles, 4, "every article made it after the retry");
  assert.ok(calls.filter((c) => c.startsWith("upload:")).length >= 2);
  assert.equal(uploads[uploads.length - 1].prepared, "paths-of-attempt-1", "the retry reuses the failed attempt's paths");
});

test("an ID store that cannot be saved stops curation; the save is retried before the run ends", { timeout: 60000 }, async () => {
  const random = Math.random;
  Math.random = () => 0; // one article per commit batch
  try {
    calls.length = 0;
    state.fetch = () => tweets(10);
    state.upload = (items) => items.map((it, i) => ({ ...it, url: `https://x/${i}`, content: "md" }));
    state.markOk = false;
    state.persistOk = true;
    await cron.processAllFolders();
    assert.equal(calls.filter((c) => c.startsWith("upload:")).length, 1, "no article after the failed save");
    assert.ok(!calls.includes("fetch:C"), "no folder after the failed save (B was fetched while A was written)");
    assert.equal(calls.filter((c) => c === "persist").length, 1, "saved on the first retry");
    assert.ok(calls.indexOf("persist") < calls.indexOf("x-cleanup"));
  } finally {
    Math.random = random;
    state.markOk = undefined;
    state.persistOk = undefined;
  }
});

test("a writer outage marks the sources it already judged (only those) and ends the X phase", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = () => tweets(10);
  const generate = state.generate;
  state.generate = (t) => { throw Object.assign(new Error("writer down"), { code: "LLM_UNAVAILABLE", usedTweets: t.slice(0, 3) }); };
  try {
    await cron.processAllFolders();
  } finally {
    state.generate = generate;
  }
  assert.deepEqual(calls.filter((c) => c.startsWith("mark:")), ["mark:3"]);
  assert.ok(!calls.includes("fetch:C"), "no folder after the outage (B was fetched while A was written)");
});

test("a stale lock is taken over; a fresh one held by a live process is not", { timeout: 60000 }, async () => {
  const old = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
  // A leftover with this process's own pid (Windows reuses pids): taken over.
  fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, startedAt: old, heartbeatAt: old }));
  calls.length = 0;
  state.fetch = () => [];
  assert.equal((await cron.processAllFolders()).ran, true);
  assert.ok(!fs.existsSync(LOCK));
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.endsWith(".stale")), [], "nothing left aside");
  // A live holder (the test runner) with a fresh heartbeat: this run is skipped.
  const now = new Date().toISOString();
  fs.writeFileSync(LOCK, JSON.stringify({ pid: process.ppid, startedAt: now, heartbeatAt: now }));
  try {
    assert.equal((await cron.processAllFolders()).ran, false);
    assert.equal(JSON.parse(fs.readFileSync(LOCK, "utf8")).pid, process.ppid, "the live lock is untouched");
  } finally {
    fs.rmSync(LOCK, { force: true });
  }
});

test("runPipeline does one run and reports it; a second call during it is refused", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = () => tweets(10);
  const [first, second] = await Promise.all([cron.runPipeline(), cron.runPipeline()]);
  assert.equal(first, "ok");
  assert.equal(second, "busy");
  assert.equal(calls.filter((c) => c === "init").length, 1, "one run, not two");
  assert.ok(!fs.existsSync(LOCK), "lock released");
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.startsWith(".pipeline-schedule")), [], "no schedule is kept");
});

test("a stop request ends the run at the next step and skips README and blog", { timeout: 60000 }, async () => {
  calls.length = 0;
  state.fetch = (folder) => { if (folder.name === "B") cron.requestStop(); return tweets(10); };
  state.upload = (items) => items.map((it, i) => ({ ...it, url: `https://x/${i}`, content: "md" }));
  const r = await cron.processAllFolders();
  assert.equal(r.stopped, true);
  assert.ok(!calls.includes("fetch:C"), "no new folder after the stop");
  assert.ok(calls.some((c) => c.startsWith("upload:")), "articles already generated are still committed");
  assert.ok(!calls.includes("readme") && !calls.includes("hf-dataset") && !calls.includes("kb-topics"), "no dataset upload or topic build once a stop was asked for");

  // A stop that reaches the writer (CLAUDE_STOPPED) is no failure: not retried, and the sources it judged are kept.
  calls.length = 0;
  state.fetch = () => tweets(10);
  let generated = 0;
  const generate = state.generate;
  state.generate = (t) => { generated++; throw Object.assign(new Error("the pipeline is stopping"), { code: "CLAUDE_STOPPED", usedTweets: t.slice(0, 2) }); };
  try {
    const started = Date.now();
    await cron.runDataPipeline({ name: "E" }).catch((e) => assert.equal(e.code, "CLAUDE_STOPPED"));
    assert.equal(generated, 1, "never retried");
    assert.ok(Date.now() - started < 3000, "no retry sleep");
    assert.deepEqual(calls.filter((c) => c.startsWith("mark:")), ["mark:2"]);
  } finally {
    state.generate = generate;
  }
});

test("a killed Claude ends the run before the stop flag is seen; a real failure that lands with a stop keeps its line", { timeout: 60000 }, async () => {
  const generate = state.generate;
  const info = helpers.logger.info;
  const lines = [];
  try {
    cron._resetStop();
    calls.length = 0;
    state.fetch = () => tweets(10);
    let n = 0;
    state.generate = (t) => { if (++n === 2) throw Object.assign(new Error("the pipeline is stopping"), { code: "CLAUDE_STOPPED", usedTweets: [] }); return generate(t); };
    const r = await cron.processAllFolders();
    assert.equal(r.stopped, true, "the kill is a stop");
    assert.equal(n, 2, "no article written after the kill");
    assert.ok(calls.includes("fetch:B") && !calls.includes("fetch:D"), "no folder after the kill (C was fetched while B was written)");
    assert.ok(!calls.includes("readme"));

    cron._resetStop();
    helpers.logger.info = (m, ...rest) => { lines.push(String(m)); return info.call(helpers.logger, m, ...rest); };
    state.generate = () => { cron.requestStop(); throw Object.assign(new Error("402: insufficient credits"), { code: "LLM_UNAVAILABLE" }); };
    await cron.processAllFolders();
    assert.ok(lines.some((l) => /^Stopping: A ends here \(it failed as the stop came: LLM_UNAVAILABLE: 402: insufficient credits\)\.$/.test(l)), lines.join("\n"));
  } finally {
    state.generate = generate;
    helpers.logger.info = info;
    cron.requestStop();
  }
});

test("one job per site at a time, in order; different sites run side by side", { timeout: 60000 }, async () => {
  const log = [];
  const job = (name, ms) => async () => { log.push(`${name}+`); await new Promise((r) => setTimeout(r, ms)); log.push(`${name}-`); };
  const failing = cron._withSite("t-a", async () => { throw new Error("boom"); });
  await Promise.all([
    assert.rejects(failing, /boom/),
    cron._withSite("t-a", job("a1", 30)),
    cron._withSite("t-a", job("a2", 5)),
    cron._withSite("t-b", job("b1", 5)),
  ]);
  assert.deepEqual(log.filter((l) => l.startsWith("a")), ["a1+", "a1-", "a2+", "a2-"], "a failed job frees the site; the next ones never overlap");
  assert.ok(log.indexOf("b1-") < log.indexOf("a1-"), "another site does not wait");
});

test("engagement runs on its own cadence beside the articles; the end steps wait for both loops", { timeout: 60000 }, async () => {
  const random = Math.random;
  Math.random = () => 0; // one article per commit batch
  try {
    cron._resetStop();
    calls.length = 0;
    overlaps.length = 0;
    state.fetch = () => tweets(10);
    state.upload = (items) => items.map((it, i) => ({ ...it, url: `https://x/${i}`, content: "md" }));
    state.redditMs = 300;
    const r = await cron.processAllFolders();
    assert.equal(r.articles, 4);
    assert.equal(calls.filter((c) => c.startsWith("upload:")).length, 4, "four batch commits");
    for (const pass of ["x-replies:regular", "x-replies:viral", "reddit"]) {
      assert.equal(calls.filter((c) => c === pass).length, 1, `${pass}: once in a run shorter than its cadence, not once per batch`);
    }
    assert.ok(calls.indexOf("fetch:D") < calls.indexOf("reddit-done"), "the articles go on while a pass is busy");
    const lastWork = Math.max(calls.lastIndexOf("reddit-done"), calls.lastIndexOf("likes"), ...calls.map((c, i) => (c.startsWith("upload:") ? i : -1)));
    assert.ok(calls.indexOf("readme") > lastWork, "README, topics, merge and the rest start after both loops");
    assert.deepEqual(overlaps, []);
  } finally {
    Math.random = random;
    state.redditMs = undefined;
  }
});

test("a stop during an engagement pass ends both loops; the run still releases everything", { timeout: 60000 }, async () => {
  cron._resetStop();
  calls.length = 0;
  state.fetch = () => tweets(10);
  state.redditMs = 200;
  const generate = state.generate;
  state.generate = (t) => { if (calls.includes("reddit")) cron.requestStop(); return generate(t); };
  try {
    const r = await cron.processAllFolders();
    assert.equal(r.stopped, true);
    assert.ok(redditPasses[redditPasses.length - 1].halted(), "the running pass sees the stop");
    assert.ok(!calls.includes("readme"));
    assert.ok(calls.includes("x-cleanup") && calls.includes("addon-cleanup"));
    assert.ok(!fs.existsSync(LOCK), "lock released");
  } finally {
    state.generate = generate;
    state.redditMs = undefined;
    cron.requestStop();
  }
});

test("a failing add-on pass or cleanup never fails the run; without an add-on the run is the same", { timeout: 60000 }, async () => {
  cron._resetStop(); // the tests above end stopped
  state.generate = (t) => ({ markdown: "# md", usedTweets: t.slice(0, 2) });
  calls.length = 0;
  state.fetch = () => tweets(10);
  state.hnFails = true;
  state.cleanupFails = true;
  try {
    const r = await cron.processAllFolders();
    assert.equal(r.ran, true);
    assert.equal(r.articles, 4);
    assert.ok(calls.includes("hn") && calls.includes("syndication"), "the run goes on past the failed pass");
    assert.ok(!fs.existsSync(LOCK), "lock released after a failed cleanup");
  } finally {
    state.hnFails = false;
    state.cleanupFails = false;
  }
  calls.length = 0;
  cron.useAddon(null);
  try {
    const r = await cron.processAllFolders();
    assert.equal(r.articles, 4);
    assert.ok(!calls.some((c) => /^(likes|x-replies|reddit|hn|addon-cleanup)/.test(c)), "no add-on work at all");
    assert.ok(calls.includes("readme") && calls.includes("x-cleanup"));
  } finally {
    cron.useAddon(addon);
  }
});

test("a duplicate of another folder's post is marked only once that post's file commits", () => {
  const marked = [];
  const mark = (raws) => marked.push(...raws.map((r) => r.id));
  const dup = { raw: { id: "5" }, duplicateOf: "post:1" };

  // Folder B commits first with a duplicate of A's post; A's batch then fails and never commits.
  const failedA = cron.createDuplicateClaims(mark);
  failedA([{ claimKeys: ["post:2"], tweets: [{ id: "6" }], deferredDuplicates: [dup] }]);
  assert.deepEqual(marked, ["6"], "the duplicate is not used up while its original is uncommitted");

  // The same batch order, but A's file lands in a later batch: the duplicate is marked then.
  const landed = cron.createDuplicateClaims(mark);
  marked.length = 0;
  landed([{ claimKeys: ["post:2"], tweets: [{ id: "6" }], deferredDuplicates: [dup] }]);
  landed([{ claimKeys: ["post:1"], tweets: [{ id: "1" }], deferredDuplicates: [] }]);
  assert.deepEqual(marked, ["6", "5", "1"], "the duplicate is marked once its original commits");
});

test("a failed batch hands its shared-page duplicate back: it is marked once A's committed post is there", { timeout: 60000 }, async () => {
  // A's file commits first (post 1 and its page). B's only fresh sources are a duplicate of that page
  // and one more, and B's batch then fails: the duplicate is still marked, because its original landed.
  const marked = [];
  const mark = (raws) => marked.push(...raws.map((r) => r.id));
  const claims = cron.createDuplicateClaims(mark);
  claims([{ claimKeys: ["post:1", "page:shared"], tweets: [{ id: "1" }], deferredDuplicates: [] }]);
  const generate = state.generate;
  const failWith = (code) => (t) => { throw Object.assign(new Error(`B failed (${code})`), { code, usedTweets: [], deferredTweets: [{ raw: { id: "5" }, duplicateOf: "page:shared" }] }); };
  try {
    for (const code of ["MARKDOWN_QUALITY_REJECTED", "LLM_UNAVAILABLE"]) {
      state.generate = failWith(code);
      await cron.runDataPipeline({ name: "B" }, { onDeferred: claims.defer }).catch((e) => assert.equal(e.code, code));
    }
    assert.deepEqual(marked, ["1", "5", "5"], "the committed post (1), then the duplicate on each failed attempt: its original is already committed");
  } finally {
    state.generate = generate;
  }
});

test("a failed batch's duplicate stays available while its original's file never commits", { timeout: 60000 }, async () => {
  const marked = [];
  const claims = cron.createDuplicateClaims((raws) => marked.push(...raws.map((r) => r.id)));
  const generate = state.generate;
  state.generate = () => { throw Object.assign(new Error("B rejected"), { code: "MARKDOWN_QUALITY_REJECTED", usedTweets: [], deferredTweets: [{ raw: { id: "5" }, duplicateOf: "page:shared" }] }); };
  try {
    await cron.runDataPipeline({ name: "B" }, { onDeferred: claims.defer });
    assert.deepEqual(marked, [], "not used up: A's file has not committed");
    claims([{ claimKeys: ["page:shared"], tweets: [{ id: "1" }], deferredDuplicates: [] }]);
    assert.deepEqual(marked, ["5", "1"], "marked once A's file does commit, in a later batch of this run (the commit itself marks post 1)");
  } finally {
    state.generate = generate;
  }
});
