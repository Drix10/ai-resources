// Search terms from a query. The index text is stripped to letters and digits, so the query gets the same
// treatment. `null` means the query asked for something but has nothing searchable (e.g. "日本", "!!!"):
// that must match nothing, never the whole archive.
export function searchTerms(q: string): string[] | null {
  const terms = String(q ?? '').toLowerCase().slice(0, 100).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean).slice(0, 8);
  return terms.length || !String(q ?? '').trim() ? terms : null;
}
