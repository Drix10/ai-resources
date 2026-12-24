const winston = require("winston");
const fs = require("fs");
const path = require("path");

// The pipeline's own folder (its .env, run state, logs) and the resources repo checkout it lives in (blog/ beside
// it). Anchored here, never to process.cwd(): a start from another directory must use the same files.
const REPO_ROOT = path.resolve(__dirname, "../..");
const CHECKOUT_ROOT = path.resolve(REPO_ROOT, "..");
// The blog folder; tests point BLOG_DIR at a temp folder (tests/_env.js).
const blogDir = () => process.env.BLOG_DIR || path.join(CHECKOUT_ROOT, "blog");

// logger.error("Step failed:", err.message) is used all over the codebase, and winston drops a
// string passed after the message. Fold every extra argument into the message instead.
const SPLAT = Symbol.for("splat");
const foldExtras = winston.format((info) => {
  const extras = info[SPLAT];
  if (Array.isArray(extras) && extras.length) {
    const parts = extras
      .map((x) => (x instanceof Error ? x.stack || x.message : x && typeof x === "object" ? (() => { try { return JSON.stringify(x); } catch { return String(x); } })() : String(x)))
      .filter((p) => p && !String(info.message).includes(p));
    if (parts.length) info.message = `${info.message} ${parts.join(" ")}`;
  }
  return info;
});

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: winston.format.combine(
    foldExtras(),
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: "helpers" },
  transports: [
    // Test runs (node --test sets NODE_TEST_CONTEXT) must not write into the live bot's logs.
    ...(process.env.NODE_TEST_CONTEXT ? [] : [
      new winston.transports.File({
        filename: path.join(REPO_ROOT, "error.log"),
        level: "error",
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      }),
      new winston.transports.File({
        filename: path.join(REPO_ROOT, "helpers.log"),
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      }),
    ]),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
  exitOnError: false,
});
// A full disk or a log file another program holds must never crash the long-running process.
logger.on("error", () => {});

/**
 * Handles errors gracefully and logs them using Winston.
 */
const handleError = (error, message = "An error occurred", additionalContext = {}) => {
  if (!error) {
    logger.error("handleError called with null/undefined error");
    return;
  }

  const errorDetails = {
    message: error.message,
    stack: error.stack,
    code: error.code,
    name: error.name,
    ...additionalContext,
    timestamp: new Date().toISOString(),
  };

  logger.error(`${message}: ${error.message}`, errorDetails);
};

// Read from env at call time: requiring config here would make every script
// that loads helpers fail without GitHub credentials, and helpers can load
// before dotenv runs. Same values as config.blog.canonicalBaseUrl and config.author.byline.
const canonicalBaseUrl = () => String(process.env.CANONICAL_BASE_URL || "").trim().replace(/\/$/, "");
const authorByline = () => {
  const name = String(process.env.AUTHOR_NAME || "").trim();
  const handle = String(process.env.AUTHOR_HANDLE || "").trim();
  return name && handle ? `${name} (${handle})` : name || handle;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Credentials, webhook URLs, private keys and internal IPs must never reach a
// public commit. Applied to generated markdown and again right before upload.
const SECRET_PATTERNS = [
  [/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g, "[REDACTED PRIVATE KEY]"],
  [/https?:\/\/(?:(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks|hooks\.slack\.com\/(?:services|workflows|triggers))\/[^\s)\]>"'`]+/gi, "[REDACTED WEBHOOK]"],
  [/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, "[REDACTED]"],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/g, "[REDACTED]"],
  [/\bgithub_pat_[A-Za-z0-9_]{22,}\b/g, "[REDACTED]"],
  [/\bsk-(?:ant-|proj-|or-)?(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{20,}/g, "[REDACTED]"],
  [/\bnvapi-[A-Za-z0-9_-]{20,}/g, "[REDACTED]"],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}/g, "[REDACTED]"],
  [/\bAIza[0-9A-Za-z_-]{35}\b/g, "[REDACTED]"],
  [/\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}\b/g, "[REDACTED]"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "[REDACTED JWT]"],
  // key = "literal": only a quoted literal is a leaked value (process.env.X and function calls are code).
  [/\b((?:api[_-]?key|secret|access[_-]?token|auth[_-]?token|password|passwd)["']?\s*[:=]\s*["'])[A-Za-z0-9_\-\/+=]{16,}(?=["'])/gi, "$1[REDACTED]"],
  // .env style: NAME_KEY=value on its own line, but only when the value looks like a real secret.
  [/^([A-Z][A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD)\s*=\s*)(?=[A-Za-z0-9_\-\/+=]*\d)(?=[A-Za-z0-9_\-\/+=]*[A-Za-z])[A-Za-z0-9_\-\/+=]{20,}$/gm, "$1[REDACTED]"],
  [/(https?:\/\/)[^\s\/:@]+:[^\s\/@]+@/gi, "$1[REDACTED]@"],
  [/\b(?:10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})\b/g, "[internal IP]"],
];

const redactSecrets = (text) => {
  if (!text || typeof text !== "string") return text;
  let out = text;
  for (const [pattern, replacement] of SECRET_PATTERNS) out = out.replace(pattern, replacement);
  return out;
};

/**
 * Generates a clean, unique, keyword-rich SEO slug based on article title, content, and resource number.
 * E.g. "🤖 AI Systems - Cloud Storage Risks" in "resources-257.md" -> "ai-systems-cloud-storage-risks-257"
 * E.g. "Personal" article "intern-to-competitor.md" -> "intern-to-competitor"
 *
 * @param {string} rawTitle - Raw title of the article
 * @param {string} content - Markdown content for fallback keyword extraction
 * @param {string} filename - Filename (e.g. "resources-257.md")
 * @param {string} categoryName - Category name (e.g. "AI Developer Tools")
 * @returns {string} - Clean semantic SEO slug
 */
const generateSeoSlug = (rawTitle, content = "", filename = "", categoryName = "") => {
  const isPersonal = String(categoryName || "").toLowerCase() === "personal";
  const fileBase = String(filename || "").replace(/\.md$/i, "");

  // Personal articles keep their established filenames as slugs (e.g. "intern-to-competitor")
  if (isPersonal && fileBase && !fileBase.startsWith("resources-")) {
    return fileBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  // 1. Strip emojis and common boilerplate prefixes from rawTitle
  let cleanTitle = String(rawTitle || "")
    .replace(/^#+\s*/, "")
    // Strip leading unicode emojis
    .replace(/^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F100}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1FA00}-\u{1FAFF}\s]+/u, "")
    // Strip common generic category/type prefixes like "Tech - ", "Tools - ", "AI Model - ", "Category - Specific Topic", "Technical - "
    .replace(/^(?:Tech(?:nical)?|Tools?|AI(?:\/ML)?(?: Model)?|Hardware Engineering|Award|Category|Specific Topic|Update|News)\s*[-:—–]\s*/i, "")
    .trim();

  // If title was "Specific Topic" or became empty, look at first paragraph for keywords
  const isGeneric = !cleanTitle || /^(?:specific topic|ai & tech|ai tools|tech updates|twitter\/?x threads)$/i.test(cleanTitle);
  if (isGeneric && content) {
    const firstLine = content
      .replace(/^#+.*$/gm, "")
      .replace(/\*\*|__|\*|_/g, "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/🔗.*$/gm, "")
      .trim()
      .split(/\r?\n/)[0] || "";
    const words = firstLine.replace(/[^a-zA-Z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 3 && !/^(the|this|and|for|with|that|from|into|about)$/i.test(w)).slice(0, 6);
    if (words.length >= 2) {
      cleanTitle = words.join(" ");
    }
  }

  // Fallback to title or category if still empty
  if (!cleanTitle) {
    cleanTitle = rawTitle || categoryName || "breakdown";
  }

  // Convert to clean kebab-case
  let slug = cleanTitle
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");

  // Extract resource number if available to guarantee 100% uniqueness
  const numMatch = fileBase.match(/(?:resources-)?(\d+)/i);
  if (numMatch && !slug.endsWith(numMatch[1])) {
    slug = `${slug}-${numMatch[1]}`;
  }

  return slug || fileBase || "article";
};

const stripEmoji = (s) => String(s || "").replace(/^[\p{Extended_Pictographic}️‍\s]+/u, "").trim();
/**
 * Slicing a UTF-16 string can land between the two halves of an emoji and leave a
 * lone surrogate. JSON.stringify then writes it as \ud83d, which is not valid
 * UTF-8 and is rejected by Turbopack, so every cut goes through this helper. A cut
 * from the start can only strand a high surrogate at the end, so that half is dropped
 * (toWellFormed would put a visible U+FFFD in titles instead).
 */
const wellFormed = (s) => s.replace(/[\uD800-\uDBFF]$/, "");
const cutAtSentence = (text, max) => {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = wellFormed(t.slice(0, max)); // later cuts of head end at ". " or a space, never mid-emoji
  const stop = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "), head.lastIndexOf("! "));
  if (stop > max * 0.5) return head.slice(0, stop + 1);
  return head.replace(/\s+\S*$/, "") + "...";
};

/**
 * A digest file holds several "### " items. Returns the item titles plus a clean
 * one-paragraph summary (the first item's opening paragraph) for listings.
 */
const PLACEHOLDER_TITLE = /^(?:category\s*[-:]\s*)?specific topic$/i;

const parseDigestItems = (content) => {
  // Split on "### " lines that are outside fenced code, exactly as the blog does when it renders.
  const raw = [];
  let fence = null;
  for (const line of String(content || "").split(/\r?\n/)) {
    const open = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length && line.trim() === open[1]) fence = null;
    } else if (open) {
      fence = open[1];
    }
    const heading = !fence && !open && line.match(/^###\s+(.+)$/);
    if (heading) raw.push({ title: heading[1], lines: [] });
    else if (raw.length) raw[raw.length - 1].lines.push(line);
  }

  const items = [];
  for (const item of raw) {
    const title = stripEmoji(item.title.replace(/\*\*/g, ""));
    if (!title || PLACEHOLDER_TITLE.test(title) || /^(read more|read on the|support)/i.test(title)) continue;
    const body = item.lines.join("\n").trim();
    if (!body) continue; // the blog drops empty items, so they must not be counted here either
    const para = body.split(/\n\s*\n/).map((p) => p.replace(/\*\*|__|`/g, "").replace(/\s+/g, " ").trim())
      .find((p) => p.length > 40 && !/^(key points|🔗|resources|-|\*|•|\d+\.)/i.test(p));
    items.push({ title: wellFormed(title.slice(0, 120)), summary: cutAtSentence(para || "", 170) });
  }
  const lead = items.find((i) => i.summary);
  return { items, summary: lead ? cutAtSentence(lead.summary, 200) : "" };
};

const isPersonalEntry = (name) => String(name).toLowerCase() === "personal";
// YYYY-MM-DD in local time: the day the article was written where it was written, not in UTC.
const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Scans every blog/content category folder and rebuilds blog/lib/articles-index.json. */
const rebuildBlogIndex = () => {
  try {
    const blogRoot = blogDir();
    // filePath stays relative to the checkout ("blog/content/..."), as the blog reads it.
    const rootDir = path.dirname(blogRoot);
    if (!fs.existsSync(blogRoot)) return;

    const articles = [];
    const seenSlugs = new Set();
    const categoryCountMap = new Map();

    const contentDir = path.join(blogRoot, "content");
    if (!fs.existsSync(contentDir)) return;

    let datesMap = null;
    try {
      const datesMapPath = path.join(blogRoot, "lib", "commit-dates-map.json");
      if (fs.existsSync(datesMapPath)) {
        datesMap = JSON.parse(fs.readFileSync(datesMapPath, "utf8"));
      }
    } catch (e) {}

    // Dates already published stay as they are: file mtimes change on every fresh clone.
    const indexPath = path.join(blogRoot, "lib", "articles-index.json");
    const knownDates = new Map();
    try {
      for (const a of JSON.parse(fs.readFileSync(indexPath, "utf8")).articles || []) {
        if (a && /^\d{4}-\d{2}-\d{2}$/.test(a.date || "")) knownDates.set(`${a.category}/${a.filename}`, a.date);
      }
    } catch (e) {}

    // Every category is a folder of blog/content (Personal and LinkedIn Insights included).
    const entries = fs.readdirSync(contentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      const catDir = path.join(contentDir, entry.name);
      try {
        const files = fs.readdirSync(catDir);
        for (const file of files) {
          if (!file.endsWith(".md") || file.toLowerCase() === "readme.md") continue;
          const filePath = path.join(catDir, file);
          const stats = fs.statSync(filePath);
          if (stats.size < 40) continue; // skip stubs

          const content = fs.readFileSync(filePath, "utf8");
          const parsed = parseDigestItems(content);
          const titleMatch = content.match(/^#\s+(.+)$/m);
          const rawTitle = isPersonalEntry(entry.name) && titleMatch
            ? titleMatch[1]
            : (parsed.items[0] && parsed.items[0].title) || (titleMatch && titleMatch[1]) || (entry.name + " - " + file.replace(".md", ""));
          const title = String(rawTitle).replace(/^#+\s*/, "").trim();
          const isPersonal = entry.name.toLowerCase() === "personal";

          const { items, summary } = parsed;
          const description = summary || ("Technical breakdown of " + title);
          const wordCount = content.split(/\s+/).filter(Boolean).length;
          const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

          let date = knownDates.get(`${entry.name}/${file}`);
          const numMatch = file.match(/resources-(\d+)/i);
          const tsMatch = file.match(/(\d{13})/);
          if (!date) {
            date = localDate(stats.mtime);
            if (tsMatch) {
              try {
                const d = new Date(parseInt(tsMatch[1], 10));
                if (!isNaN(d.getTime())) date = localDate(d);
              } catch (e) {}
            } else if (numMatch) {
              try {
                const num = parseInt(numMatch[1], 10);
                // Files numbered under 200 take their date from the commit-date map.
                if (num < 200 && datesMap && datesMap[num]) {
                  date = datesMap[num];
                }
              } catch (e) {}
            }
          }

          const categorySlug = entry.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
          const fileBase = file.replace(".md", "");
          const legacySlug = categorySlug + "/" + fileBase;
          const articleSeoSlug = generateSeoSlug(title, content, file, entry.name);
          let slug = categorySlug + "/" + articleSeoSlug;
          for (let n = 2; seenSlugs.has(slug); n++) slug = categorySlug + "/" + articleSeoSlug + "-" + n;
          seenSlugs.add(slug);

          // Kept with its punctuation and accents: the blog's search tokenizer reads "C++" and "Beyoncé" from it.
          const searchKeywords = (title + " " + description + " " + entry.name + " " + items.map((i) => i.title).join(" ") + " " + wellFormed(content.slice(0, 600))).toLowerCase().replace(/\s+/g, " ");

          articles.push({
            slug,
            legacySlug,
            category: entry.name,
            categorySlug,
            filename: file,
            filePath: path.relative(rootDir, filePath),
            title,
            description,
            items: items.slice(0, 10).map((i) => i.title),
            itemCount: items.length,
            searchKeywords,
            date,
            readingTimeMinutes,
            wordCount,
            author: authorByline(),
            isPersonal,
            canonicalUrl: canonicalBaseUrl() + "/articles/" + slug,
            mtimeMs: stats.mtimeMs
          });

          categoryCountMap.set(entry.name, {
            name: entry.name,
            slug: categorySlug,
            count: (categoryCountMap.get(entry.name)?.count || 0) + 1
          });
        }
      } catch (e) {}
    }

    // Sort newest articles first:
    // 1. By Date (YYYY-MM-DD) descending
    // 2. By Resource collection number descending (e.g. resources-242 before resources-001)
    // 3. By file modification timestamp descending
    articles.sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      const numA = parseInt(a.filename.match(/resources-(\d+)/i)?.[1] || "0", 10);
      const numB = parseInt(b.filename.match(/resources-(\d+)/i)?.[1] || "0", 10);
      if (numA !== numB) {
        return numB - numA;
      }
      return (b.mtimeMs || 0) - (a.mtimeMs || 0);
    });

    const categories = Array.from(categoryCountMap.values()).sort((a, b) => b.count - a.count);

    fs.writeFileSync(
      indexPath,
      JSON.stringify({ articles: articles.map(({ mtimeMs, ...rest }) => rest), categories }),
      "utf8"
    );
    logger.info("rebuildBlogIndex: Successfully updated blog/lib/articles-index.json with " + articles.length + " articles.");
  } catch (err) {
    logger.error("rebuildBlogIndex: Failed to rebuild blog index:", err);
  }
};

module.exports = Object.freeze({
  REPO_ROOT,
  CHECKOUT_ROOT,
  blogDir,
  handleError,
  logger,
  sleep,
  redactSecrets,
  generateSeoSlug,
  rebuildBlogIndex,
  localDate,
});
