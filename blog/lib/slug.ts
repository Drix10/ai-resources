// Address lookup for digests. Kept free of imports so it can be tested without the content index.

export interface SlugEntry {
  slug: string;
  legacySlug?: string;
  filename: string;
  categorySlug: string;
}

// Every address of a digest (current slug, bare slug, counter slug, file name) maps to that digest.
// An address shared by more than one digest is left out, so it resolves to nothing instead of to
// whichever digest happened to be registered last (e.g. "resources-318" exists in several categories).
export function buildSlugIndex<T extends SlugEntry>(articles: T[]): Map<string, T> {
  const owners = new Map<string, Set<T>>();
  const add = (key: string, a: T) => {
    const k = key.toLowerCase();
    let set = owners.get(k);
    if (!set) {
      set = new Set<T>();
      owners.set(k, set);
    }
    set.add(a);
  };

  for (const a of articles) {
    // Primary SEO slug: e.g. "cs-academics/github-rest-api-updates-272"
    add(a.slug, a);

    // Bare SEO slug without category: e.g. "github-rest-api-updates-272"
    const slugParts = a.slug.split('/');
    if (slugParts.length > 1) add(slugParts[slugParts.length - 1], a);

    // Counter slug (category + file name): e.g. "cs-academics/resources-272"
    if (a.legacySlug) add(a.legacySlug, a);

    // Bare file name: e.g. "resources-272", and "<category>/resources-272"
    const fileBase = a.filename.replace(/\.md$/i, '');
    add(fileBase, a);
    add(a.categorySlug + '/' + fileBase, a);
  }

  const index = new Map<string, T>();
  for (const [key, set] of owners) {
    if (set.size === 1) index.set(key, set.values().next().value as T);
  }
  return index;
}

// Resolves a request path (already split on "/") to one digest, or null.
// - The whole path must match a known address; a path with a category never falls back to a bare
//   slug from another category.
// - "resources-N" is the only number form accepted, so "cs-academics/whatever-328" is a miss.
// - A trailing ".md", URL-encoded text and spaces in category names ("AI Developer Tools") are accepted.
export function resolveSlug<T>(index: Map<string, T>, slugPath: string[]): T | null {
  if (!Array.isArray(slugPath) || slugPath.length === 0) return null;

  let target = slugPath.join('/');
  try {
    target = decodeURIComponent(target);
  } catch (e) {}
  target = target.trim().toLowerCase().replace(/\.md$/, '').replace(/\s+/g, '-');
  const parts = target.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  // A folder name ("Devs, Designers, DevRel") becomes its category slug the way the pipeline makes it.
  for (let i = 0; i < parts.length - 1; i++) parts[i] = parts[i].replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  target = parts.join('/');

  const exact = index.get(target);
  if (exact) return exact;

  const lastPart = parts[parts.length - 1];
  const numMatch = lastPart.match(/^resources-(\d+)$/);
  if (parts.length === 1) {
    // A bare slug or file name, e.g. "github-rest-api-updates-272" or "resources-272".
    if (!numMatch) return index.get(lastPart) ?? null;
  }
  if (numMatch) {
    const prefix = parts.slice(0, -1).join('/');
    const withPrefix = (name: string) => (prefix ? `${prefix}/${name}` : name);
    const padded = numMatch[1].padStart(3, '0');
    const plain = String(parseInt(numMatch[1], 10));
    return index.get(withPrefix(`resources-${padded}`)) ?? index.get(withPrefix(`resources-${plain}`)) ?? null;
  }
  return null;
}
