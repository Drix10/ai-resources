// Search terms from a query. The index text is stripped to letters and digits, so the query gets the same
// treatment. `null` means the query asked for something but has nothing searchable (e.g. "日本", "!!!"):
// that must match nothing, never the whole archive.

// Names that are mostly punctuation. Stripping the text to letters and digits would leave "C++" as the single
// letter "c" (which matches almost the whole archive) and ".NET" as "net", so both sides spell these names out
// as one plain token instead.
const SYMBOL_TERMS: ReadonlyArray<readonly [RegExp, string]> = [
  [/(?<![a-z0-9])c\+\+/g, ' cplusplus '],
  [/(?<![a-z0-9])c#/g, ' csharp '],
  [/(?<![a-z0-9])f#/g, ' fsharp '],
  [/\.net(?![a-z])/g, ' dotnet '],
];

// Lower-case the text, spell out the symbol names, and split what is left into letter and digit tokens. The query
// and the index both go through this, so "C++" and "cplusplus" find each other.
export function termTokens(text: string): string[] {
  // (accents are folded, so "Pokémon" and "Pokemon" are one token)
  let s = String(text ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  for (const [pattern, token] of SYMBOL_TERMS) s = s.replace(pattern, token);
  return s.replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean);
}

export function searchTerms(q: string): string[] | null {
  const raw = String(q ?? '').trim().slice(0, 100);
  if (!raw) return [];
  // A word in another script cannot be answered by this index. Dropping it silently answers a different
  // question ("日本 AI" would return every AI briefing), so a query that holds one matches nothing.
  // An accented Latin letter ("café") is folded below, not another script.
  if (/(?!\p{Script=Latin})\p{L}/u.test(raw)) return null;
  // A single letter left over from punctuation ("R&D", "A/B") is not a word worth searching for.
  const terms = termTokens(raw).filter((t) => t.length > 1 || /\d/.test(t)).slice(0, 8);
  return terms.length ? terms : null;
}
