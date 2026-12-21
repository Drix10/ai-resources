const fs = require("fs");
const path = require("path");
const config = require("../../config");
const { logger, generateSeoSlug, REPO_ROOT } = require("../utils/helpers");

// Identifies the pipeline to DEV.to and the blog; the blog address is its contact URL when set.
const userAgent = () => `ai-resources-pipeline/1.0${config.syndication.canonicalBaseUrl ? ` (${config.syndication.canonicalBaseUrl})` : ""}`;

// The "Read More & Connect" footer of a DEV.to copy: the canonical link, the byline and the
// author's links (config.author), each line only when its value is set. Null when there is nothing to add.
const devtoFooter = (canonicalUrl) => {
  const { byline, bio, websiteUrl, links } = config.author;
  const lines = [];
  if (canonicalUrl) lines.push(`**Canonical / interactive version:** [${new URL(canonicalUrl).host}](${canonicalUrl})`);
  if (byline) lines.push(`Written by **${websiteUrl ? `[${byline}](${websiteUrl})` : byline}**${bio ? `, ${bio}` : ""}.`);
  const linkLines = [];
  for (let i = 0; i < links.length; i += 3) linkLines.push(`- ${links.slice(i, i + 3).map((l) => `[${l.label}](${l.url})`).join(" · ")}`);
  if (linkLines.length) lines.push(linkLines.join("\n"));
  return lines.length ? `\n\n---\n\n### Read More & Connect\n\n${lines.join("\n\n")}\n` : null;
};

// DEV.to tags readers follow, from a topic folder's name: "ai", up to two topical tags ("technology"
// when none fits), then "news".
// The squashed folder name ("aidevelopertools") is a tag nobody follows.
const TOPIC_TAGS = [
  [/\b(?:cyber|security\b)/i, "security"],
  [/developer|\bdevs\b|devrel|infrastructure/i, "programming"],
  [/robot/i, "robotics"],
  [/\bvision\b/i, "computervision"],
  [/quantum/i, "quantum"],
  [/crypto|web3|decentrali/i, "web3"],
  [/health|science|neuro/i, "science"],
  [/\bar vr\b|spatial|holodeck|virtual/i, "vr"],
  [/founder|venture|investor|\bvc\b|\bcompan(?:y|ies)\b|enterprise|consult|real estate/i, "startup"],
  [/education|academic/i, "learning"],
  [/policy|ethic/i, "ethics"],
  [/marketing|content creation|\bpr\b/i, "marketing"],
  [/music|audio|film|artist/i, "creativity"],
  [/climate|weather/i, "climate"],
  [/vehicle|transport/i, "automotive"],
];
const topicTags = (folder) => {
  const name = String(folder || "");
  const topical = TOPIC_TAGS.filter(([re]) => re.test(name)).map(([, tag]) => tag).slice(0, 2);
  return [...new Set(["ai", ...(topical.length ? topical : ["technology"]), "news"])];
};

class SyndicationService {
  constructor() {
    this.DEFAULT_TIMEOUT_MS = 30000;
    // DEV.to throttles article creation hard; 2.5s spacing tripped 429s on every batch.
    this.RATE_LIMIT_DELAY_MS = 10000;
    // Circuit breaker: after a 401/429 stop calling DEV.to for a cooldown instead of
    // burning a request (and a 429 strike) per queued article.
    this._blockedUntil = 0;
    this._blockReason = "";
    this._queue = Promise.resolve();
    this._pendingCount = 0;
    // Persistent queue (processQueue): live-check budget, post attempts before giving up,
    // and how long an article may wait for its canonical page before it is marked failed.
    this.LIVE_CHECK_TIMEOUT_MS = 10000;
    this.MAX_ATTEMPTS = 3;
    this.MAX_PENDING_MS = 14 * 24 * 60 * 60 * 1000;
    // Done and failed records are kept this long (so a re-queue of the same URL is still a no-op), then dropped.
    this.KEEP_FINISHED_MS = 30 * 24 * 60 * 60 * 1000;
  }

  /**
   * Serializes syndication tasks in a FIFO queue to prevent burst rate-limit violations
   * Automatically resets queue promise when empty to prevent long-term memory retention.
   */
  async enqueue(task) {
    this._pendingCount++;
    const run = this._queue.then(async () => {
      let result;
      try {
        result = await task();
        return result;
      } finally {
        // A skipped task made no request, so it owes no rate-limit spacing.
        if (!result?.skipped) await new Promise((res) => setTimeout(res, this.RATE_LIMIT_DELAY_MS));
      }
    });
    this._queue = run
      .catch(() => {})
      .finally(() => {
        this._pendingCount = Math.max(0, this._pendingCount - 1);
        if (this._pendingCount === 0) {
          this._queue = Promise.resolve();
        }
      });
    return run;
  }

  tripBreaker(ms, reason) {
    this._blockedUntil = Date.now() + ms;
    this._blockReason = reason;
    logger.warn(`SyndicationService: DEV.to paused for ${Math.round(ms / 60000)} min (${reason}).`);
  }

  /**
   * Sanitizes tags to conform to platform constraints (alphanumeric, lowercase, max 4)
   */
  topicTags(folder) {
    return topicTags(folder);
  }

  sanitizeTags(tags = [], maxTags = 4) {
    if (!Array.isArray(tags)) {
      tags = typeof tags === "string" ? tags.split(/[\s,#]+/) : [];
    }
    const clean = tags
      .map((t) => String(t || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().trim())
      .filter((t) => t.length >= 2 && t.length <= 20);
    return Array.from(new Set(clean)).slice(0, maxTags);
  }

  /**
   * Validates if a URL is well-formed http(s)
   */
  isValidUrl(url) {
    if (!url || typeof url !== "string") return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  /**
   * Publish an article to DEV.to via REST API with canonical URL backlink protection
   */
  async publishToDevTo({ title, description = "", markdown, tags = [], canonicalUrl, coverImage, published = true }) {
    return this.enqueue(async () => {
      if (Date.now() < this._blockedUntil) {
        return { success: false, platform: "devto", skipped: true, error: `DEV.to paused: ${this._blockReason}` };
      }
      const apiKey = config.syndication?.devto?.apiKey;
      if (!apiKey) {
        logger.warn("SyndicationService: DEVTO_API_KEY not configured. Skipping DEV.to publish.");
        return { success: false, platform: "devto", error: "Missing DEVTO_API_KEY" };
      }

      const safeTitle = String(title || "Technical Breakdown").trim().slice(0, 120);
      const cleanTags = this.sanitizeTags(tags, 4);
      let validCanonical = this.isValidUrl(canonicalUrl) ? canonicalUrl : undefined;

      const autoPublish = config.syndication.devto.enabled;
      const isPublished = typeof published === "boolean" ? (published && autoPublish) : autoPublish;

      const buildPayload = (cUrl) => ({
        article: {
          title: safeTitle,
          ...(description ? { description: String(description).trim().slice(0, 150) } : {}),
          published: Boolean(isPublished),
          body_markdown: String(markdown || ""),
          tags: cleanTags.length > 0 ? cleanTags : ["tech", "ai", "coding"],
          ...(cUrl ? { canonical_url: cUrl } : {}),
          ...(coverImage && this.isValidUrl(coverImage) ? { main_image: coverImage } : {}),
        },
      });

      const sendRequest = async (payload, maxRetries = 2) => {
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), this.DEFAULT_TIMEOUT_MS);
          try {
            const response = await fetch("https://dev.to/api/articles", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "api-key": apiKey,
                "User-Agent": userAgent(),
              },
              signal: controller.signal,
              body: JSON.stringify(payload),
            });

            const rawText = await response.text();
            let data;
            try {
              data = JSON.parse(rawText);
            } catch {
              data = { error: rawText.trim() };
            }

            if (response.status === 401) {
              this.tripBreaker(6 * 60 * 60 * 1000, "HTTP 401 - check DEVTO_API_KEY");
              return { ok: false, status: 401, data };
            }
            const isTransient = response.status === 429 || response.status >= 500 || (typeof data?.error === "string" && data.error.toLowerCase().includes("retry later"));
            if (isTransient && attempt < maxRetries) {
              const retryAfter = Number(response.headers.get("retry-after"));
              const waitSeconds = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 60) : 5 + attempt * 2;
              logger.warn(`SyndicationService: DEV.to transient response (${rawText.trim() || response.status}). Backing off for ${waitSeconds}s before retry (attempt ${attempt + 1}/${maxRetries})...`);
              await new Promise((res) => setTimeout(res, waitSeconds * 1000));
              continue;
            }

            if (response.status === 429) this.tripBreaker(15 * 60 * 1000, "HTTP 429 rate limited");
            return { ok: response.ok, status: response.status, data };
          } catch (fetchErr) {
            // Timeouts (AbortError) and network errors are transient too: retry them.
            if (attempt < maxRetries) {
              const waitSeconds = 3 + attempt * 2;
              logger.warn(`SyndicationService: Network error (${fetchErr.message}). Retrying in ${waitSeconds}s (attempt ${attempt + 1}/${maxRetries})...`);
              await new Promise((res) => setTimeout(res, waitSeconds * 1000));
              continue;
            }
            throw fetchErr;
          } finally {
            clearTimeout(timeout);
          }
        }
      };

      try {
        logger.info(`SyndicationService: Publishing to DEV.to ("${safeTitle.slice(0, 40)}...")...`);
        let result = await sendRequest(buildPayload(validCanonical));

        // Only "Canonical url has already been taken" means this article is already on DEV.to;
        // re-posting would publish a duplicate. Any other 422 (an invalid canonical, a bad
        // tag) is a real failure that must stay visible and be retried.
        if (!result.ok && result.status === 422 && /has already been taken/i.test(JSON.stringify(result.data))) {
          logger.info("SyndicationService: DEV.to already has an article with this canonical URL; skipping duplicate.");
          // Not "skipped": a request was made, so the queue still owes rate-limit spacing.
          return { success: true, platform: "devto", duplicate: true, status: 422 };
        }

        if (!result.ok) {
          const failed = new Error(`DEV.to returned HTTP ${result.status}: ${JSON.stringify(result.data?.error || result.data)}`);
          failed.status = result.status;
          throw failed;
        }

        logger.info(`SyndicationService: Successfully published to DEV.to! URL: ${result.data.url}`);
        return { success: true, platform: "devto", url: result.data.url, id: result.data.id, status: result.status };
      } catch (error) {
        const msg = error?.name === "AbortError" ? "DEV.to request timed out" : error.message;
        logger.error(`SyndicationService: DEV.to publishing failed: ${msg}`);
        return { success: false, platform: "devto", error: msg, status: error?.status || 0 };
      }
    });
  }

  /**
   * The DEV.to payload for a committed markdown file: title, enriched markdown and its canonical blog URL.
   */
  prepareMarkdownArticle({ title, description = "", markdown, tags = [], category, relativePath, coverImage, published = true, seoSlug }) {
    let canonicalUrl;
    let enrichedMarkdown = String(markdown || "");

    if (relativePath) {
      const normalizedPath = String(relativePath).replace(/\\/g, "/");
      const pathWithoutExt = normalizedPath.replace(/\.md$/i, "");
      const parts = pathWithoutExt.split("/");
      const folderName = parts.length > 1 ? parts[0] : (category || "AI");
      const fileBase = parts[parts.length - 1];
      const categorySlug = folderName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

      const fileName = `${fileBase}.md`;
      const titleMatch = enrichedMarkdown.match(/^#\s+(.+)$/m) || enrichedMarkdown.match(/^###\s+(.+)$/m);
      const rawTitle = titleMatch ? titleMatch[1] : (title || `${folderName} #${fileBase}`);
      const computedSlug = seoSlug || generateSeoSlug(rawTitle, enrichedMarkdown, fileName, folderName);

      const cleanPath = `${categorySlug}/${computedSlug}`;
      // No blog address (CANONICAL_BASE_URL): no canonical page, so nothing is queued for DEV.to.
      canonicalUrl = config.syndication.canonicalBaseUrl ? `${config.syndication.canonicalBaseUrl}/articles/${cleanPath}` : undefined;

      // Guarantee DEV.to articles contain reciprocal backlinks to both the blog and GitHub file
      const isSpecial = categorySlug === "personal" || categorySlug === "linkedin-insights";
      const footer = isSpecial ? null : devtoFooter(canonicalUrl);
      if (footer && !enrichedMarkdown.includes("Read More & Connect") && !enrichedMarkdown.includes("Read on the AI Knowledge Hub")) {
        enrichedMarkdown = enrichedMarkdown.trimEnd() + footer;
      }
    } else if (config.syndication.canonicalBaseUrl) {
      const categorySlug = String(category || title || "tech").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
      canonicalUrl = `${config.syndication.canonicalBaseUrl}/articles/${categorySlug}-${Date.now()}`;
    }

    return {
      title: String(title || "Technical Breakdown").trim().slice(0, 120),
      // DEV.to's search snippet: up to 150 characters, cut at a word.
      description: ((d) => (d.length > 150 ? `${d.slice(0, 147).replace(/\s+\S*$/, "")}...` : d))(String(description || "").replace(/\s+/g, " ").trim()),
      markdown: enrichedMarkdown,
      tags: this.sanitizeTags(tags),
      canonicalUrl,
      coverImage,
      published,
    };
  }

  // ---------------------------------------------------------------------
  // Persistent DEV.to queue. A committed article is recorded here (keyed by its
  // canonical URL) and posted by processQueue() only once that URL is live on the
  // blog. The record survives restarts; a rate limit leaves the rest pending.
  // ---------------------------------------------------------------------

  queuePath() {
    return process.env.SYNDICATION_QUEUE_PATH || path.join(REPO_ROOT, "data", "syndication-queue.json");
  }

  readQueue() {
    const file = this.queuePath();
    let raw;
    try {
      raw = fs.readFileSync(file, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return { items: {} };
      throw error; // unreadable for another reason: never overwrite it with an empty queue
    }
    try {
      const data = JSON.parse(raw);
      return { items: data && typeof data.items === "object" && data.items ? data.items : {} };
    } catch (error) {
      // Keep the damaged file for a human; start a fresh queue beside it.
      const aside = `${file}.corrupt-${Date.now()}`;
      try { fs.renameSync(file, aside); } catch { /* best effort */ }
      logger.error(`SyndicationService: ${file} was not valid JSON; moved it to ${aside}.`);
      return { items: {} };
    }
  }

  // Write-then-rename, retried: on Windows an antivirus or indexer briefly holding the
  // file makes rename fail with EPERM/EBUSY.
  async writeQueue(queue) {
    const file = this.queuePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(queue, null, 2), "utf8");
    for (let attempt = 1; ; attempt++) {
      try {
        fs.renameSync(tmp, file);
        return;
      } catch (error) {
        if (!["EPERM", "EBUSY", "EACCES"].includes(error.code) || attempt >= 6) {
          try { fs.unlinkSync(tmp); } catch { /* best effort */ }
          throw error;
        }
        await new Promise((res) => setTimeout(res, 50 * attempt));
      }
    }
  }

  // Read-modify-write under an in-process lock, so an enqueue during processQueue's
  // network calls is never overwritten by a stale copy.
  async mutateQueue(fn) {
    const run = (this._queueLock || Promise.resolve()).then(async () => {
      const queue = this.readQueue();
      const result = await fn(queue);
      await this.writeQueue(queue);
      return result;
    });
    this._queueLock = run.catch(() => {});
    return run;
  }

  /**
   * Records a committed markdown file for DEV.to. Never posts; processQueue does that once the
   * canonical page is live. An already-queued canonical URL is left as it is (no double post).
   */
  async queueMarkdownArticle(args) {
    if (!config.syndication?.devto?.apiKey) return null; // nothing would ever post it
    const article = this.prepareMarkdownArticle(args);
    if (!article.canonicalUrl) return null;
    return this.mutateQueue((queue) => {
      if (!queue.items[article.canonicalUrl]) {
        const now = new Date().toISOString();
        queue.items[article.canonicalUrl] = { ...article, status: "pending", attempts: 0, createdAt: now, updatedAt: now };
        logger.info(`SyndicationService: queued for DEV.to once live: ${article.canonicalUrl}`);
      }
      return queue.items[article.canonicalUrl];
    });
  }

  // The canonical page's HTTP status (HEAD, or GET where HEAD is not allowed); null when it could not be reached.
  async canonicalStatus(url) {
    for (const method of ["HEAD", "GET"]) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.LIVE_CHECK_TIMEOUT_MS);
      try {
        const res = await fetch(url, { method, redirect: "follow", signal: controller.signal, headers: { "User-Agent": userAgent() } });
        try { await res.body?.cancel(); } catch { /* nothing to release */ }
        if (method === "HEAD" && (res.status === 405 || res.status === 501)) continue;
        return res.status;
      } catch (error) {
        return null;
      } finally {
        clearTimeout(timeout);
      }
    }
    return null;
  }

  /**
   * Posts pending queue items whose canonical page is live. Not live yet: stays pending.
   * 429 or a tripped breaker: stops, leaving the rest pending. A duplicate canonical: done.
   * Any other failure: retried on later runs, failed after MAX_ATTEMPTS.
   */
  async processQueue({ maxItems = Infinity } = {}) {
    const summary = { posted: 0, duplicates: 0, notLive: 0, failed: 0, retrying: 0, paused: false };
    if (!config.syndication?.devto?.apiKey || this._processing) return summary; // one pass at a time: no double posts
    this._processing = true;
    try {
      await this.mutateQueue((queue) => this.pruneQueue(queue));
      const hasPending = Object.values(this.readQueue().items).some((it) => it && it.status === "pending");
      if (hasPending && !(await this.keyAccepted(config.syndication.devto.apiKey))) {
        summary.paused = true; // rejected key: the queue waits, untouched, for the next run
      } else {
        await this.drainQueue(summary, maxItems);
      }
    } finally {
      this._processing = false;
    }
    logger.info(`SyndicationService: DEV.to queue: ${summary.posted} posted, ${summary.duplicates} already there, ${summary.notLive} not live yet, ${summary.retrying} to retry, ${summary.failed} failed${summary.paused ? ", paused" : ""}.`);
    return summary;
  }

  // Bounds the file: finished records go after KEEP_FINISHED_MS, and a failed one never needs its body.
  pruneQueue(queue, now = Date.now()) {
    for (const [url, item] of Object.entries(queue.items)) {
      if (!item || (item.status !== "done" && item.status !== "failed")) continue;
      const at = Date.parse(item.updatedAt || item.createdAt || "");
      if (!Number.isFinite(at) || now - at > this.KEEP_FINISHED_MS) delete queue.items[url];
      else if (item.status === "failed") delete item.markdown;
    }
  }

  // One cheap authenticated GET before a pass. A rejected key is logged once as a warning for this
  // run, so the queue is left untouched and no article is posted with it. Network errors are not
  // judged here: the post itself reports them.
  async keyAccepted(apiKey) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.DEFAULT_TIMEOUT_MS);
    try {
      const res = await fetch("https://dev.to/api/users/me", {
        headers: { "api-key": apiKey, "User-Agent": userAgent() },
        signal: controller.signal,
      });
      try { await res.body?.cancel(); } catch { /* nothing to release */ }
      if (res.status !== 401) return true;
      logger.warn("SyndicationService: DEV.to rejected DEVTO_API_KEY (HTTP 401). Skipping DEV.to this run; queued articles stay queued. Set DEVTO_API_KEY to a valid key.");
      return false;
    } catch {
      return true;
    } finally {
      clearTimeout(timeout);
    }
  }

  async drainQueue(summary, maxItems) {
    const pending = Object.values(this.readQueue().items).filter((it) => it && it.status === "pending");
    let attempted = 0;
    for (const item of pending) {
      if (attempted >= maxItems) break;
      if (Date.now() < this._blockedUntil) { summary.paused = true; break; }
      const status = await this.canonicalStatus(item.canonicalUrl);
      if (status !== 200) {
        summary.notLive++;
        const ageMs = Date.now() - Date.parse(item.createdAt || 0);
        // Only a page that is definitely gone ends the wait: a 5xx, a timeout or a blog move stays pending.
        if (ageMs > this.MAX_PENDING_MS && (status === 404 || status === 410)) {
          await this.updateQueueItem(item.canonicalUrl, { status: "failed", lastError: "canonical page never went live", markdown: undefined });
          summary.failed++;
        }
        continue;
      }
      attempted++;
      const result = await this.publishToDevTo(item);
      if (result.success) {
        // A posted article no longer needs its body in the queue file.
        await this.updateQueueItem(item.canonicalUrl, { status: "done", duplicate: Boolean(result.duplicate), devtoUrl: result.url || null, markdown: undefined, lastError: undefined });
        result.duplicate ? summary.duplicates++ : summary.posted++;
        continue;
      }
      if (result.skipped || result.status === 429 || result.status === 401) {
        summary.paused = true; // rate limit or bad key: the rest wait for the next run
        await this.updateQueueItem(item.canonicalUrl, { lastError: result.error });
        break;
      }
      const attempts = (Number(item.attempts) || 0) + 1;
      const failed = attempts >= this.MAX_ATTEMPTS;
      await this.updateQueueItem(item.canonicalUrl, { status: failed ? "failed" : "pending", attempts, lastError: result.error, ...(failed ? { markdown: undefined } : {}) });
      failed ? summary.failed++ : summary.retrying++;
    }
  }

  async updateQueueItem(canonicalUrl, patch) {
    return this.mutateQueue((queue) => {
      const item = queue.items[canonicalUrl];
      if (!item) return null;
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete item[k];
        else item[k] = v;
      }
      item.updatedAt = new Date().toISOString();
      return item;
    });
  }
}

module.exports = new SyndicationService();
