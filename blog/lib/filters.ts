// Checks for the filter values of /api/articles and the search page. A value that cannot be used is an
// error (400 from the API), never silently ignored or allowed to match nothing.

export interface CategoryLike {
  name: string;
  slug: string;
}

// The slug rule: lowercase, runs of anything but letters and digits become one "-".
export const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// The category a filter names: its name in any letter case ("ai developer tools"), or its slug in any
// spelling the slug rule maps to it ("AI-Developer-Tools"). null when none matches.
export function findCategory<T extends CategoryLike>(value: string, categories: T[]): T | null {
  const v = String(value ?? '').trim();
  if (!v) return null;
  const lower = v.toLowerCase();
  const slug = slugOf(v);
  return categories.find((c) => c.name.toLowerCase() === lower || c.slug === slug || slugOf(c.name) === slug) ?? null;
}

// Whether a name's category list (as the signals file gives it) includes the filtered category; no filter keeps all.
// A name with no category list (an older signals file) is in no category, so it is left out of a filtered list.
export function inSignalCategory(categoryNames: string[] | undefined, category: CategoryLike | null): boolean {
  if (!category) return true;
  return (categoryNames ?? []).some((c) => c.toLowerCase() === category.name.toLowerCase() || slugOf(c) === category.slug);
}

// A source handle as an X account name, without a leading @ and case-insensitive.
export function normalizeSourceHandle(value: string): string {
  return String(value ?? '').trim().replace(/^@/, '').toLowerCase();
}

// A real calendar day written YYYY-MM-DD ("2026-02-30" and "2026-1-5" are not).
export function isRealDate(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''));
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

// A limit as a whole number of at least 1, or null when it is not one ("0", "abc", "2.5" are errors).
export function parseLimit(value: string): number | null {
  const v = String(value ?? '').trim();
  if (!/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n >= 1 ? Math.min(n, 100) : null; // the API documents a cap of 100; a huge number saturates instead of becoming Infinity
}

// A sort order the API can apply; "quickest" is an accepted alias for "quick".
export const SORT_VALUES = ['newest', 'quick', 'quickest', 'alphabetical'] as const;

export function parseSort(value: string): string | null {
  const v = String(value ?? '').trim();
  return (SORT_VALUES as readonly string[]).includes(v) ? v : null;
}

// A page as a whole number of at least 1, or null when it is not one ("0", "abc", "2.5" are errors).
export function parsePage(value: string): number | null {
  const v = String(value ?? '').trim();
  if (!/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n >= 1 ? Math.min(n, 10000) : null; // keep the API's existing upper bound
}
