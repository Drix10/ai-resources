const { logger, handleError, sleep, REPO_ROOT, CHECKOUT_ROOT, blogDir } = require("../utils/helpers");
const { runMovements } = require("../../scripts/movements");
const fs = require("fs");
const path = require("path");
const config = require("../../config");
const twitterService = require("./twitter");
const TwitterService = new twitterService();
const hfDataset = require("./hfDataset");
const kbTopics = require("./kbTopics");
const GithubService = require("./github");
const llmService = require("./llm");

const BLOG_PATHS = ["blog/content", "blog/lib/articles-index.json", "blog/lib/movements.json"];
const BLOG_SYNC_SUBJECT = "feat(blog): sync new curated AI resource guides";
// The only branch the blog sync commits to and pushes (the one the blog server deploys from).
const BLOG_DEPLOY_BRANCH = process.env.BLOG_DEPLOY_BRANCH || "main";
const envMs = (name, fallback) => {
  const n = parseInt(process.env[name], 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};
const MAX_RETRIES = 3;
// Base delay between a folder's attempts (tests set PIPELINE_RETRY_DELAY_MS=0).
const RETRY_DELAY = envMs("PIPELINE_RETRY_DELAY_MS", 5000);
// The writer keeps about half its sources and a file needs 2 articles: fewer than 4 vetted posts is not
// worth a list's writing calls. Quality is the article gates' job, not this count's.
const MIN_PUBLISHABLE_CANDIDATES = 4;
// Anchored to the repo, not process.cwd(); tests point PIPELINE_LOCK_PATH and BLOG_REPO_DIR at temp folders.
const PIPELINE_LOCK_PATH = process.env.PIPELINE_LOCK_PATH || path.join(REPO_ROOT, ".pipeline.lock");
// The git checkout the blog sync commits in and pushes from.
const blogRepoDir = () => process.env.BLOG_REPO_DIR || CHECKOUT_ROOT;
// Longer than any step that blocks the event loop (a synchronous ffmpeg encode is capped at 15 min),
// so a live run's lock is never mistaken for a dead one.
const PIPELINE_LOCK_STALE_AFTER_MS = 30 * 60 * 1000;
let lockHeartbeatTimer = null;

// Set by stopPipeline: the running cycle stops at its next step (no new folders, no more posts).
let stopRequested = false;
const stopping = () => stopRequested;

// One browser job per site at a time, in the order asked: the article loop (X fetches, the add-on's afterArticle
// job) and the add-on's side loop share each site's tab and chromedriver session. Different sites run side by side:
// each service attaches its own session and drives its own window (a hidden tab would stop rendering).
const siteQueues = {};
const withSite = (site, job) => {
  const run = (siteQueues[site] || Promise.resolve()).then(job);
  siteQueues[site] = run.catch(() => {});
  return run;
};
// Each add-on pass runs at most once in this window (jittered), so a run is never paced by them.
const ENGAGE_EVERY_MS = 25 * 60 * 1000;

// Two processes can race to reclaim the same stale lock; the loser finds it already gone.
const safeUnlink = (filePath) => {
  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

// Removes a lock judged stale (`judged` is what was read from it; null when unreadable). Moved aside
// by rename, which succeeds for one process only, and the moved file must be the very lock judged
// stale: another run may have taken over in between, and its fresh lock is put back.
const takeOverStaleLock = (judged) => {
  const grave = `${PIPELINE_LOCK_PATH}.${process.pid}.stale`;
  try {
    fs.renameSync(PIPELINE_LOCK_PATH, grave);
  } catch {
    return false;
  }
  let moved = null;
  try { moved = JSON.parse(fs.readFileSync(grave, "utf8")); } catch { /* unreadable, like the one judged */ }
  if (moved && (!judged || moved.pid !== judged.pid || moved.heartbeatAt !== judged.heartbeatAt)) {
    try { fs.renameSync(grave, PIPELINE_LOCK_PATH); } catch { /* gone; nothing to restore */ }
    return false;
  }
  safeUnlink(grave);
  return true;
};

const startLockHeartbeat = () => {
  if (lockHeartbeatTimer) clearInterval(lockHeartbeatTimer);
  lockHeartbeatTimer = setInterval(() => {
    try {
      if (!fs.existsSync(PIPELINE_LOCK_PATH)) return;
      const lock = JSON.parse(fs.readFileSync(PIPELINE_LOCK_PATH, "utf8"));
      if (lock.pid === process.pid) {
        fs.writeFileSync(
          PIPELINE_LOCK_PATH,
          JSON.stringify({ ...lock, heartbeatAt: new Date().toISOString() }),
          "utf8",
        );
      }
    } catch (error) {
      logger.warn(`Could not update pipeline lock heartbeat: ${error.message}`);
    }
  }, 30000);
  if (lockHeartbeatTimer.unref) lockHeartbeatTimer.unref();
};

const lockIsFresh = (lock) => {
  const timestamp = Date.parse(lock?.heartbeatAt || lock?.startedAt || "");
  return Number.isFinite(timestamp) && Date.now() - timestamp <= PIPELINE_LOCK_STALE_AFTER_MS;
};

const lockFileIsFresh = () => {
  try {
    return Date.now() - fs.statSync(PIPELINE_LOCK_PATH).mtimeMs <= PIPELINE_LOCK_STALE_AFTER_MS;
  } catch (error) {
    return false;
  }
};

const acquirePipelineLock = () => {
  try {
    const fd = fs.openSync(PIPELINE_LOCK_PATH, "wx");
    try {
      const now = new Date().toISOString();
      fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, startedAt: now, heartbeatAt: now }));
      startLockHeartbeat();
    } finally {
      try { fs.closeSync(fd); } catch (closeError) { }
    }
    return true;
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    let lock = null;
    try {
      lock = JSON.parse(fs.readFileSync(PIPELINE_LOCK_PATH, "utf8"));
      if (!Number.isInteger(lock?.pid) || lock.pid <= 0) {
        if (lockFileIsFresh()) {
          logger.warn("Pipeline lock is being initialized; skipping this run.");
          return false;
        }
        return takeOverStaleLock(lock) && acquirePipelineLock();
      }
      // Our own pid in the lock can only be a leftover (Windows reuses pids after a quick
      // restart): this process never asks for the lock while it holds it.
      if (lock.pid === process.pid) {
        return takeOverStaleLock(lock) && acquirePipelineLock();
      }
      // A lock left by a terminated run must not block the next run.
      process.kill(lock.pid, 0);
      // The PID may have been reused by an unrelated process: a live holder keeps
      // heartbeating, so a stale heartbeat means the lock is dead.
      if (!lockIsFresh(lock)) {
        logger.warn(`Pipeline lock heartbeat is stale (PID ${lock.pid} reused or hung); reclaiming.`);
        return takeOverStaleLock(lock) && acquirePipelineLock();
      }
      logger.warn(`Another pipeline process is already running (PID ${lock.pid}); skipping this run.`);
      return false;
    } catch (lockError) {
      if (lockError.code === "ESRCH" || (lockError instanceof SyntaxError && !lockFileIsFresh())) {
        return takeOverStaleLock(lock) && acquirePipelineLock();
      }
      if (lockError instanceof SyntaxError && lockFileIsFresh()) {
        logger.warn("Pipeline lock is being updated; skipping this run.");
        return false;
      }
      if (lockError.code === "EPERM") {
        if (!lock || !lockIsFresh(lock)) {
          return takeOverStaleLock(lock) && acquirePipelineLock();
        }
        logger.warn(`Pipeline lock belongs to an inaccessible active process (PID ${lock.pid}); skipping this run.`);
        return false;
      }
      throw lockError;
    }
  }
};

const releasePipelineLock = () => {
  if (lockHeartbeatTimer) {
    clearInterval(lockHeartbeatTimer);
    lockHeartbeatTimer = null;
  }
  try {
    if (!fs.existsSync(PIPELINE_LOCK_PATH)) return;
    const lock = JSON.parse(fs.readFileSync(PIPELINE_LOCK_PATH, "utf8"));
    if (lock.pid === process.pid) safeUnlink(PIPELINE_LOCK_PATH);
  } catch (error) {
    logger.warn(`Could not release pipeline lock: ${error.message}`);
  }
};

// Runs a command without blocking the event loop (the lock heartbeat must keep beating during a
// multi-minute build) and returns its exit status and output instead of throwing.
const run = (command, args, { timeout = 60000, shell = false, cwd } = {}) =>
  new Promise((resolve) => {
    const { spawn, spawnSync } = require("child_process");
    let out = "";
    let err = "";
    let timedOut = false;
    let done = false;
    const finish = (r) => { if (!done) { done = true; clearTimeout(timer); resolve(r); } };
    // Git must never wait on a login prompt or a credential-manager window nobody will answer.
    const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" };
    const child = spawn(command, args, { shell, windowsHide: true, env, cwd });
    const timer = setTimeout(() => {
      timedOut = true;
      // Kill the whole tree (a shell's grandchild holds the pipes open otherwise), then stop waiting.
      if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", timeout: 15000 });
      else child.kill("SIGKILL");
      child.stdout.destroy();
      child.stderr.destroy();
      finish({ status: -1, out, err, timedOut });
    }, timeout);
    child.stdout.on("data", (d) => { out = (out + d).slice(-4000); });
    child.stderr.on("data", (d) => { err = (err + d).slice(-4000); });
    child.on("error", (e) => finish({ status: -1, out, err: err || e.message, timedOut }));
    child.on("close", (status) => finish({ status: timedOut ? -1 : status, out, err, timedOut }));
  });

/**
 * Publishes blog/content and the search index to the repo the blog server deploys from; true once pushed. This runs git in the
 * checkout the bot runs from, which may also be where you develop, so it is careful:
 *  - only on BLOG_DEPLOY_BRANCH (main): never commits to or pushes a feature branch;
 *  - at most one new blog commit a day: once one reached origin today, new files wait for tomorrow;
 *  - never pushes your own unpushed commits: it waits until you have pushed them;
 *  - builds first and stages after, so a failed build never leaves blog files in your index;
 *  - pulls only when upstream did not touch a file you have uncommitted edits in, so the
 *    autostash can never leave conflict markers in source files;
 *  - recovers from an interrupted rebase or a stale index.lock left by a killed run.
 */
const publishBlog = async (root) => {
  const fail = (step, result) => {
    const detail = (result.err || result.out || "").trim().split("\n").slice(-3).join(" | ");
    logger.error(`Cycle End: blog sync stopped at "${step}"${result.timedOut ? " (timed out)" : ""}: ${detail}`);
  };
  const lines = (r) => String(r.out || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const inRepo = (command, args, opts) => run(command, args, { ...opts, cwd: root });
  try {
    // A run killed mid-rebase or mid-commit leaves these behind; nothing else ever clears them.
    const gitDir = path.join(root, ".git");
    if (fs.existsSync(path.join(gitDir, "rebase-merge")) || fs.existsSync(path.join(gitDir, "rebase-apply"))) {
      logger.warn("Cycle End: aborting a rebase a previous run left behind.");
      await inRepo("git", ["rebase", "--abort"], { timeout: 30000 });
    }
    const indexLock = path.join(gitDir, "index.lock");
    try { if (Date.now() - fs.statSync(indexLock).mtimeMs > 10 * 60 * 1000) fs.rmSync(indexLock, { force: true }); } catch { /* none */ }

    const branchResult = await inRepo("git", ["rev-parse", "--abbrev-ref", "HEAD"], { timeout: 10000 });
    const branch = branchResult.out.trim();
    if (branchResult.status !== 0 || !branch || branch === "HEAD") {
      return logger.error("Cycle End: blog sync skipped: not on a branch (detached HEAD).");
    }
    if (branch !== BLOG_DEPLOY_BRANCH) {
      return logger.warn(`Cycle End: blog sync skipped: the checkout is on "${branch}", not ${BLOG_DEPLOY_BRANCH}; switch back and the next run publishes everything.`);
    }

    const changed = await inRepo("git", ["status", "--porcelain", "--", ...BLOG_PATHS], { timeout: 30000 });
    const hasChanges = changed.status === 0 && lines(changed).length > 0;
    const unpushed = await inRepo("git", ["log", `origin/${branch}..HEAD`, "--format=%s"], { timeout: 30000 });
    const unpushedSubjects = unpushed.status === 0 ? lines(unpushed) : [];
    // Your own commits never ride along with the bot's push: they go when you push them.
    const ownCommits = unpushedSubjects.filter((s) => s !== BLOG_SYNC_SUBJECT);
    if (!hasChanges && !unpushedSubjects.length) return logger.info("Cycle End: no new blog files to publish.");

    if (hasChanges) {
      logger.info("Cycle End: running the blog build before publishing...");
      // (one command string: npm is a .cmd on Windows, so it needs the shell, and Node warns of args passed beside one)
      const build = await inRepo("npm --prefix blog run build", [], { timeout: 15 * 60 * 1000, shell: true });
      if (build.status !== 0) return fail("blog build", build);
      logger.info("Cycle End: blog build passed.");

      // A path that does not exist (no movements.json yet) would fail the whole add.
      const paths = BLOG_PATHS.filter((p) => fs.existsSync(path.join(root, p)));
      const added = await inRepo("git", ["add", "--", ...paths], { timeout: 30000 });
      if (added.status !== 0) return fail("git add", added);
      const commit = await inRepo("git", ["commit", "-m", BLOG_SYNC_SUBJECT, "--", ...paths], { timeout: 60000 });
      if (commit.status !== 0) {
        await inRepo("git", ["reset", "-q", "--", ...paths], { timeout: 30000 });
        return fail("git commit", commit);
      }
    }

    if (ownCommits.length) {
      return logger.warn(`Cycle End: blog committed locally but not pushed: ${ownCommits.length} of your own commit(s) are unpushed on ${branch} ("${ownCommits[0]}"). The bot never pushes your work; push it and the blog goes with it.`);
    }

    const fetched = await inRepo("git", ["fetch", "origin", branch], { timeout: 120000 });
    if (fetched.status !== 0) return fail("git fetch", fetched);
    // Upstream changes to a file you are editing would make the autostash conflict: wait instead.
    const dirty = await inRepo("git", ["status", "--porcelain", "--untracked-files=no"], { timeout: 30000 });
    // Porcelain lines are "XY path" (or "XY old -> new"): untrimmed, since X is a space for unstaged edits.
    const dirtyFiles = new Set(String(dirty.out || "").split("\n").filter((l) => l.trim())
      .map((l) => l.replace(/\r$/, "").slice(3).split(" -> ").pop().replace(/^"|"$/g, "")));
    const incoming = await inRepo("git", ["diff", "--name-only", `HEAD...origin/${branch}`], { timeout: 30000 });
    const clash = lines(incoming).filter((f) => dirtyFiles.has(f));
    if (clash.length) {
      return logger.warn(`Cycle End: blog committed locally but not pushed: origin changed ${clash.length} file(s) you have uncommitted edits in (${clash.slice(0, 3).join(", ")}). Commit or stash them; the next run pushes.`);
    }

    const pulled = await inRepo("git", ["pull", "--rebase", "--autostash", "origin", branch], { timeout: 120000 });
    if (pulled.status !== 0) {
      await inRepo("git", ["rebase", "--abort"], { timeout: 30000 });
      return fail("git pull --rebase", pulled);
    }
    const pushed = await inRepo("git", ["push", "origin", `HEAD:${branch}`], { timeout: 120000 });
    if (pushed.status !== 0) return fail("git push", pushed);
    logger.info(`Cycle End: pushed the blog to origin/${branch} (the blog server picks it up).`);
    return true;
  } catch (error) {
    logger.error(`Cycle End: blog sync failed unexpectedly: ${error.message}`);
  }
  return false;
};
const syncBlogToGit = async (root = blogRepoDir()) => (await publishBlog(root)) === true;

// Outages that hit every folder the same way: retrying them only hammers X or the provider.
const RUN_ENDING_CODES = new Set(["LOCAL_LLM_UNAVAILABLE", "LLM_UNAVAILABLE", "X_UNAVAILABLE"]);

// Set when the published-ID store could not be written: curation stops for the run and
// the save is retried before it ends (the next run would otherwise curate the same sources again).
let idsUnsaved = false;
const markPublished = (collections) => {
  if (TwitterService.markContentAsPublished(collections) === false) idsUnsaved = true;
};

// Called with each batch's committed files (one run). A duplicate of another folder's post is marked
// only once the file holding that post commits; if the post's file never lands, it stays available.
// `.defer` takes the duplicates of a folder whose file did not ship (or failed): same rule, no file.
const createDuplicateClaims = (mark) => {
  const committedKeys = new Set();
  const awaitingOriginal = new Map();
  const defer = (deferredDuplicates) => {
    for (const d of deferredDuplicates || []) {
      if (committedKeys.has(d.duplicateOf)) mark([d.raw]);
      else awaitingOriginal.set(d.duplicateOf, [...(awaitingOriginal.get(d.duplicateOf) || []), d.raw]);
    }
  };
  const commit = (committed) => {
    // Committed posts and pages first, so a duplicate in this same batch finds its original.
    for (const item of committed) {
      for (const k of item.claimKeys || []) {
        committedKeys.add(k);
        const waiting = awaitingOriginal.get(k);
        if (waiting?.length) mark(waiting);
        awaitingOriginal.delete(k);
      }
    }
    for (const item of committed) {
      mark(item.tweets);
      defer(item.deferredDuplicates);
    }
  };
  return Object.assign(commit, { defer });
};

// Signal rows for the movements layer (P1): one JSONL row per published briefing,
// appended only for committed files. A failed append is logged, never fatal:
// the rows are derived data and the next runs re-accrue them.
const SIGNALS_PATH = () => process.env.SIGNALS_PATH || path.join(REPO_ROOT, "data", "signals.jsonl");
const appendSignals = (rows) => {
  const clean = (Array.isArray(rows) ? rows : []).filter(Boolean);
  if (!clean.length) return;
  try {
    fs.mkdirSync(path.dirname(SIGNALS_PATH()), { recursive: true });
    fs.appendFileSync(SIGNALS_PATH(), clean.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8");
  } catch (e) {
    logger.warn(`Could not append ${clean.length} signal row(s): ${e.message}`);
  }
};

// Two tries inside (it reattaches the browser on a session error) times runDataPipeline's three.
const fetchFolder = (folder) => withSite("x", () => {
  logger.info(`Fetching tweets for folder: ${folder.name}...`);
  return TwitterService.fetchTweets({ folder, maxRetries: 2, shouldStop: stopping });
});

// `prefetched`: this folder's fetch, already started (its first attempt); `onFetched` runs once the
// sources are in, before the writer starts (the run fetches the next folder meanwhile).
// `onDeferred` receives the duplicates of another folder's post that a failed or rejected attempt handed back.
const runDataPipeline = async (folder, { prefetched = null, onFetched = () => {}, onDeferred = () => {} } = {}) => {
  let tweets = null;
  for (let retryCount = 0; retryCount < MAX_RETRIES; retryCount++) {
    try {
      if (!tweets) {
        // Let failures reach the retry loop. Converting a browser/network failure
        // into an empty array makes the pipeline falsely report "no new content".
        const pending = prefetched || fetchFolder(folder);
        prefetched = null; // a retry fetches again
        const fetched = await pending;
        if (!Array.isArray(fetched)) {
          throw new Error(`X fetch returned an invalid result for folder ${folder.name}`);
        }

        if (fetched.length === 0) {
          logger.info(`No new content found on X for folder: ${folder.name}`);
          return null;
        }

        if (fetched.length < MIN_PUBLISHABLE_CANDIDATES) {
          logger.info(
            `Skipping ${folder.name}: only ${fetched.length} vetted posts (fewer than ${MIN_PUBLISHABLE_CANDIDATES}).`
          );
          return null;
        }
        // A writer retry reuses these instead of scraping X again.
        tweets = fetched;
        onFetched();
      }

      const { markdown: markdownContent, usedTweets, deferredTweets, keys, signals } = await llmService.generateMarkdownBatched(tweets, folder?.name);

      return {
        folder,
        queryName: folder.name,
        // Only the sources the writer consumed are marked after the commit; the rest stay
        // available for the next run.
        tweets: Array.isArray(usedTweets) ? usedTweets : tweets,
        // Duplicates of another folder's post, and the post/page keys this file publishes: the
        // duplicates are marked once the file holding their original commits.
        deferredDuplicates: Array.isArray(deferredTweets) ? deferredTweets : [],
        claimKeys: Array.isArray(keys) ? keys : [],
        markdownContent,
        fileBuffer: Buffer.from(markdownContent),
        // Signal rows accrue only here: a folder whose file ships. A file that never
        // commits (quality reject, failed batch) leaves no rows, like unshipped keys.
        signals: Array.isArray(signals) ? signals : [],
      };
    } catch (error) {
      // Duplicates of another folder's post are not dropped on a failed attempt: they are marked
      // once that post's file commits (this run), and stay available if it never does.
      if (Array.isArray(error.deferredTweets) && error.deferredTweets.length) onDeferred(error.deferredTweets);
      if (error.code === "MARKDOWN_QUALITY_REJECTED") {
        // The writer judged these sources (thin, off-topic, rejected): mark them so the next run
        // does not spend calls on them again. The error carries them, so log only its message.
        if (Array.isArray(error.usedTweets) && error.usedTweets.length) markPublished(error.usedTweets);
        logger.warn(`${folder.name}: no file this run (${error.message}); ${error.usedTweets?.length || 0} judged source(s) will not be retried.`);
        return null;
      }
      // A stop is no failure: nothing is retried or reported, and the sources judged before it are kept.
      if (error.code === "CLAUDE_STOPPED" || stopping()) {
        if (Array.isArray(error.usedTweets) && error.usedTweets.length) markPublished(error.usedTweets);
        throw error;
      }
      logger.error(`Pipeline error for folder ${folder.name} (attempt ${retryCount + 1}/${MAX_RETRIES}): ${error.message}`, { code: error.code });
      if (RUN_ENDING_CODES.has(error.code)) {
        // The writer judged some sources before it went down: mark those (only those), or the next
        // run pays to judge them again.
        if (Array.isArray(error.usedTweets) && error.usedTweets.length) markPublished(error.usedTweets);
        throw error;
      }
      if (retryCount === MAX_RETRIES - 1) {
        handleError(
          error,
          `Pipeline error for folder (attempt ${retryCount + 1}/${MAX_RETRIES})`,
          { folder }
        );
        throw error;
      }
      logger.info(`Retrying in ${RETRY_DELAY * (retryCount + 1)}ms...`);
      await sleep(RETRY_DELAY * (retryCount + 1));
    }
  }
};

// A long wait that ends as soon as a stop is requested.
const pauseUnlessStopped = async (ms) => {
  const end = Date.now() + ms;
  while (!stopping() && Date.now() < end) await sleep(Math.min(1000, end - Date.now()));
};

// The IDs of committed sources are only in memory: keep trying to write them before the run ends.
const saveIdsBeforeExit = async () => {
  for (let attempt = 1; attempt <= 4; attempt++) {
    await sleep(RETRY_DELAY * attempt);
    if (TwitterService.persistProcessedIds()) {
      idsUnsaved = false;
      return logger.info("Published X IDs saved on retry.");
    }
  }
  logger.error("Published X IDs could NOT be saved: the next run may curate this run's sources again. Check the store file (.processed-tweet-ids.json) and its folder permissions.");
};

/**
 * One run: curates every folder and commits the articles in batches while the add-on's passes (if any) run
 * beside them, then updates the README, syncs the blog and runs the DEV.to queue.
 */
const processAllFolders = async () => {
  if (!acquirePipelineLock()) return { ran: false };

  try {
    // Re-read the processed-ID store (another instance or a manual edit may have changed it) and
    // start this run's cross-folder dedupe sets.
    TwitterService.beginRun?.();
    llmService.beginRun?.();
    idsUnsaved = false;
    const successfulArticles = [];
    const folders = config.folders;
    logger.info(`Processing all ${folders.length} folders this run.`);
    // A random batch size of 1 to 8 articles per commit.
    const nextBatchSize = () => Math.floor(Math.random() * 8) + 1;
    let COMMIT_BATCH_SIZE = nextBatchSize(); // re-rolled after every batch commit
    let pendingBatch = [];

    // Two loops run side by side, each browser job under its site's lock (withSite):
    //  - the article loop: while the writer works on a folder, the next folder is fetched on X and the
    //    add-on's afterArticle job runs (if any); commits go in batches
    //  - the side loop: the add-on's passes (if any), each at most once per ENGAGE_EVERY_MS.
    // Without an add-on the side loop has nothing to do. Add-on jobs are never fatal to the run.
    // A fatal error in the article loop stops the side loop too.
    let aborted = false;
    const halted = () => stopping() || aborted;
    const addonCtx = { twitter: TwitterService, xReady: () => xReady, halted };
    const guarded = (label, job) => async () => {
      try {
        await job(addonCtx);
      } catch (addonErr) {
        logger.error(`${label} failed (non-fatal): ${addonErr?.message ?? addonErr}`);
      }
    };
    const afterArticle = addon?.afterArticle;
    const likeAfterArticle = afterArticle && guarded("Add-on afterArticle", afterArticle.run);
    const passes = (addon?.passes ? addon.passes(addonCtx) : [])
      .map((p) => ({ site: p.site, on: p.on || (() => true), run: guarded(`Add-on pass ${p.name || p.site}`, p.run), dueAt: 0 }));
    let articlesDone = false;
    let wakeEngagement = () => {};
    const articlesFinished = new Promise((resolve) => { wakeEngagement = resolve; });
    // Rounds of the passes that are due, until the articles are done (one last round then: whatever came
    // due meanwhile) or the run halts.
    const engagementLoop = async () => {
      try {
        while (!halted()) {
          const last = articlesDone;
          for (const p of passes) {
            if (halted()) return;
            if (Date.now() < p.dueAt) continue;
            await withSite(p.site, () => (p.on() && !halted() ? p.run() : null));
            p.dueAt = Date.now() + ENGAGE_EVERY_MS * (0.88 + Math.random() * 0.24);
          }
          if (last) return;
          const wake = Math.min(...passes.map((p) => p.dueAt));
          while (!halted() && !articlesDone && Date.now() < wake) {
            await Promise.race([articlesFinished, sleep(Math.min(1000, wake - Date.now()))]);
          }
        }
      } catch (loopErr) {
        logger.error("Engagement loop failed (non-fatal):", loopErr?.message ?? loopErr);
      }
    };

    // A batch whose commit failed (a GitHub blip) is retried once at the end of the run, with the
    // paths it was given: if the failed attempt landed after all, the retry finds it on the branch.
    const failedBatches = [];
    // One instance for the run: a duplicate deferred by any folder, failed or committed, is marked once its original commits.
    const markCommittedClaims = createDuplicateClaims(markPublished);
    const flushBatch = async ({ retry = false, prepared = null } = {}) => {
      if (pendingBatch.length === 0) return;
      // Committing while the published-ID store cannot be written would let the next run curate
      // (and commit) the same sources again: these stay uncommitted and their sources unmarked.
      if (idsUnsaved) {
        logger.error(`Not committing ${pendingBatch.length} article(s): the published-ID store could not be saved this run.`);
        pendingBatch = [];
        return;
      }
      const batchToCommit = [...pendingBatch];
      pendingBatch = [];
      COMMIT_BATCH_SIZE = nextBatchSize();

      logger.info(
        `Flushing batch of ${batchToCommit.length} folder article(s) to GitHub in 1 consolidated commit...`
      );

      try {
        const results = await GithubService.uploadMarkdownBatch(
          batchToCommit,
          `${config.github.owner}/${config.github.repo}`,
          {
            prepared,
            // Only a confirmed GitHub commit consumes the source IDs, and they are marked the moment
            // it lands, before anything else: a kill afterwards never leaves committed items unmarked.
            // Signal rows land the same way: committed files only, never judged-but-unshipped sources.
            onCommitted: (committed) => {
              markCommittedClaims(committed);
              appendSignals(committed.flatMap((item) => item.signals || []));
            },
          }
        );

        for (const item of results) {
          logger.info(`Pipeline succeeded for folder ${item.queryName}: ${item.url}`);
          successfulArticles.push({
            title: item.queryName,
            githubUrl: item.url,
            fullContent: item.content
          });
        }
      } catch (batchErr) {
        logger.error(`Batch GitHub commit failed for ${batchToCommit.length} folders${retry ? " (retry)" : "; will retry at the end of the run"}:`, batchErr);
        if (!retry) failedBatches.push({ items: batchToCommit, prepared: batchErr?.prepared || null });
      }
    };

    // A branch an earlier run left unmerged (stopped, crashed) goes into main first: a new day's branch made
    // from main without it would number the same digest files again and never merge.
    await GithubService.finishRunBranches(config.github.owner, config.github.repo);

    // The X phase is isolated: a session or network failure there must not cost the run its
    // README update and blog sync. Init goes first on the X lock, before any X job.
    let xReady = true;
    const xInit = withSite("x", () => TwitterService.init()).catch((xErr) => {
      xReady = false;
      logger.error(`X session unavailable this run; skipping curation: ${xErr?.message ?? xErr}`);
    });
    const engaging = engagementLoop();

    const articleLoop = async () => {
      await xInit;
      let consecutiveFailures = 0;
      // The next folder's fetch, started while the writer works on this one.
      let prefetch = null;
      // The last article's afterArticle job (add-on), done while the next one is written.
      let likes = Promise.resolve();
      let likesBusy = false;
      try {
        for (const [i, folder] of (xReady ? folders : []).entries()) {
          const prefetched = prefetch?.folder === folder ? prefetch.promise : null;
          prefetch = null;
          if (stopping()) {
            logger.warn("Stop requested: no more folders this run.");
            break;
          }
          if (idsUnsaved) {
            logger.error("The published-ID store could not be saved: no more curation this run.");
            break;
          }
          const onFetched = () => {
            const next = folders[i + 1];
            if (!next || stopping() || idsUnsaved) return;
            prefetch = { folder: next, promise: fetchFolder(next) };
            prefetch.promise.catch(() => {}); // handled when its folder's turn comes
          };
          try {
            const prepared = await runDataPipeline(folder, { prefetched, onFetched, onDeferred: markCommittedClaims.defer });
            consecutiveFailures = 0;
            if (prepared) {
              logger.info(
                `Prepared article for ${prepared.queryName}. Queued in commit batch (${pendingBatch.length + 1}/${COMMIT_BATCH_SIZE}).`
              );
              pendingBatch.push(prepared);
              // While the last round still waits on its site (a pass holds it), this round is skipped rather
              // than holding up the next fetch.
              if (likeAfterArticle && !likesBusy) {
                likesBusy = true;
                likes = withSite(afterArticle.site, likeAfterArticle).finally(() => { likesBusy = false; });
              }
              if (pendingBatch.length >= COMMIT_BATCH_SIZE) {
                await flushBatch();
              }
            } else {
              logger.info(
                `Pipeline completed for folder with no article (no new threads, or generation failed gates - see warnings above).`
              );
            }
          } catch (error) {
            if (error.code === "CLAUDE_STOPPED" || stopping()) {
              // A killed Claude means the run is stopping, even before the stop flag is seen.
              requestStop();
              // A real failure that lands during a stop is still worth its line.
              const why = error.code === "CLAUDE_STOPPED" ? "" : ` (it failed as the stop came: ${error.code ? `${error.code}: ` : ""}${error.message})`;
              logger.info(`Stopping: ${folder.name} ends here${why}.`);
              break;
            }
            logger.error(`Pipeline iteration failed for folder ${folder.name}:`, error);
            if (error.code === "LOCAL_LLM_UNAVAILABLE") {
              logger.warn("Local Ollama service is unavailable. Stopping this run instead of retrying every folder.");
              break;
            }
            if (RUN_ENDING_CODES.has(error.code)) {
              logger.warn(`${error.code}: ending the X phase for this run (${error.message}).`);
              if (error.code === "X_UNAVAILABLE") xReady = false; // no X replies either
              break;
            }
            // An outage (DNS, network, a dead browser) fails every folder the same way: stop the X
            // phase after three in a row instead of retrying all of them, and still finish the run.
            if (++consecutiveFailures >= 3) {
              logger.warn("Three folders failed in a row; ending the X phase for this run.");
              break;
            }
          }
        }
      } finally {
        // Nothing of this loop outlives it: a fetch or likes still running (a break, a stop) is waited for.
        await Promise.all([prefetch?.promise.catch(() => {}), likes]);
      }

      // Flush any remaining prepared articles in final batch (also when stopping: they are generated).
      if (pendingBatch.length > 0) {
        logger.info(`Flushing final remaining batch of ${pendingBatch.length} folder article(s)...`);
        await flushBatch();
      }
      for (const batch of failedBatches.splice(0)) {
        logger.info(`Retrying a failed batch of ${batch.items.length} folder article(s)...`);
        pendingBatch = batch.items;
        await flushBatch({ retry: true, prepared: batch.prepared });
      }
    };

    // The end steps below start only once both loops are done.
    try {
      await articleLoop();
    } catch (loopErr) {
      aborted = true;
      throw loopErr;
    } finally {
      articlesDone = true;
      wakeEngagement();
      await engaging;
    }

    if (stopping()) {
      logger.warn("Stop requested: skipping the README update and blog sync.");
      return { ran: true, articles: successfulArticles.length, stopped: true };
    }

    await GithubService.updateReadmeWithNewFile(
      config.github.owner,
      config.github.repo
    );
    // Daily: topic pages and TIMELINE.md, committed on the run's branch so the merge below takes them too.
    try {
      await kbTopics.runKbTopics({ shouldStop: stopping });
    } catch (topicsErr) {
      logger.warn(`Cycle End: topic pages failed (non-fatal): ${topicsErr?.message ?? topicsErr}`);
    }
    // Weekly: movements (what's accelerating), committed on the run's branch the same way.
    // The local blog copy rides the blog sync below, feeding the /signals page and API.
    try {
      const moved = await runMovements({ shouldStop: stopping });
      if (moved.ran && moved.changed && moved.json) {
        try {
          fs.mkdirSync(path.join(blogDir(), "lib"), { recursive: true });
          fs.writeFileSync(path.join(blogDir(), "lib", "movements.json"), moved.json, "utf8");
          logger.info(`Cycle End: movements refreshed (${moved.movements} topic(s) accelerating).`);
        } catch (blogErr) {
          logger.warn(`Cycle End: local movements copy failed (non-fatal): ${blogErr.message}`);
        }
      } else {
        logger.info(`Cycle End: movements ${moved.ran ? "unchanged" : `skipped (${moved.reason})`}.`);
      }
    } catch (movementsErr) {
      logger.warn(`Cycle End: movements failed (non-fatal): ${movementsErr?.message ?? movementsErr}`);
    }
    // The run's commits (and any an earlier run left on its branch) go into main through a merged pull request.
    await GithubService.finishRunBranches(config.github.owner, config.github.repo);

    // Weekly: the resources repo as a Hugging Face dataset (skipped without HF_TOKEN or inside 7 days of the last upload).
    if (!stopping()) {
      try {
        await hfDataset.runHfDataset({ shouldStop: stopping });
      } catch (hfErr) {
        logger.warn(`Cycle End: Hugging Face dataset upload failed (non-fatal): ${hfErr?.message ?? hfErr}`);
      }
    }

    if (successfulArticles.length > 0) {
      logger.info(`Cycle End: Successfully processed and syndicated ${successfulArticles.length} curated guide(s).`);
    }
    let blogPushed = false;

    // Rebuild the blog index, then publish every new article in one blog commit.
    try {
      const { rebuildBlogIndex } = require("../utils/helpers");
      if (typeof rebuildBlogIndex === "function") {
        rebuildBlogIndex();
        logger.info("Cycle End: Rebuilt local Knowledge Hub search index.");
      }

      // Commit and push the blog content, but only after the blog still builds with it.
      blogPushed = await syncBlogToGit();
    } catch (indexErr) {
      logger.warn("Cycle End: Index rebuild skipped:", indexErr.message);
    }

    // DEV.to copies go out only once their canonical blog page is live, so this runs last: the blog
    // server pulls and rebuilds within a few minutes of the push.
    // Anything not live yet stays queued for the next run.
    if (!stopping()) {
      try {
        const syndication = require("./syndication");
        if (typeof syndication.processQueue === "function") {
          if (blogPushed) await pauseUnlessStopped(4 * 60 * 1000);
          if (!stopping()) {
            const synd = await syndication.processQueue();
            if (synd) logger.info(`Cycle End: DEV.to queue: ${JSON.stringify(synd)}`);
          }
        }
      } catch (syndErr) {
        logger.warn(`Cycle End: DEV.to queue failed (non-fatal): ${syndErr?.message ?? syndErr}`);
      }
    }

    // Delete failure screenshots older than three days.
    TwitterService.cleanupScreenshots();
    return { ran: true, articles: successfulArticles.length, xReady };
  } finally {
    if (idsUnsaved) await saveIdsBeforeExit();
    // Release the browsers at the end of the run, whatever happened in it.
    await TwitterService.cleanup().catch(() => {});
    await cleanupAddon();
    releasePipelineLock();
  }
};

let activePipelinePromise = null;

/**
 * An add-on plugs extra work into the run without touching this file (see the README):
 *  - passes(ctx): [{ name, site, on(), run(ctx) }], run beside the articles, each at most once per ENGAGE_EVERY_MS
 *  - afterArticle: { site, run(ctx) }, after each prepared article while the next one is written
 *  - cleanup(): releases what it holds, at the end of the run and on a stop
 * ctx = { twitter (the X session), xReady() (false once X is down this run), halted() }. Its jobs are never
 * fatal to the run, and each runs under its site's lock (withSite).
 */
let addon = null;
const useAddon = (next) => { addon = next || null; };
const cleanupAddon = async () => {
  try {
    await addon?.cleanup?.();
  } catch (error) {
    logger.error("Error cleaning up the add-on:", error);
  }
};

/**
 * One full run, started by `npm start`: articles and batch commits, the add-on's passes, the blog push
 * and DEV.to.
 * Resolves "ok", "locked" (another run holds the lock), "stopped" or "failed".
 */
const runPipeline = async () => {
  if (activePipelinePromise) {
    logger.warn("A pipeline run is already in progress.");
    return "busy";
  }
  logger.info(`Running the pipeline at ${new Date().toISOString()}`);
  const pipelinePromise = processAllFolders();
  activePipelinePromise = pipelinePromise;
  try {
    const result = await pipelinePromise;
    return result?.ran === false ? "locked" : result?.stopped ? "stopped" : "ok";
  } catch (error) {
    logger.error("Pipeline run failed:", error);
    return "failed";
  } finally {
    if (activePipelinePromise === pipelinePromise) activePipelinePromise = null;
  }
};

/** Asks the running cycle to stop at its next step (no new folders, no add-on jobs). */
const requestStop = () => {
  stopRequested = true;
};

/** Stops the run (if any) at its next step, then releases the browsers. */
const stopPipeline = async () => {
  requestStop();

  if (activePipelinePromise) {
    try {
      await activePipelinePromise;
    } catch (error) {
      logger.error("Error waiting for active pipeline during shutdown:", error);
    } finally {
      activePipelinePromise = null;
    }
  }

  try {
    await TwitterService.cleanup();
    logger.info("Twitter service cleaned up");
  } catch (error) {
    logger.error("Error cleaning up Twitter service:", error);
  }
  await cleanupAddon();
};

// A hard exit (a second Ctrl+C, a forced deadline) skips the finally blocks: never leave the lock.
process.on("exit", releasePipelineLock);

module.exports = {
  useAddon,
  runPipeline,
  stopPipeline,
  requestStop,
  releasePipelineLock,
  syncBlogToGit,
  processAllFolders,
  runDataPipeline,
  createDuplicateClaims, // tests only: the cross-folder duplicate marking used by onCommitted
  // tests only: a stopped module stays stopped (the process exits after a stop)
  _resetStop: () => { stopRequested = false; },
  _withSite: withSite, // tests only
};
