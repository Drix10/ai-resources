import fs from 'node:fs';
import path from 'node:path';
import { cleanTitle, findSummary, getAllCategories, getArticleBySlug } from '@/lib/markdown';

export interface SignalSample {
  headline: string;
  date: string;
  category: string;
  url: string;
  briefing: string;
}

export interface RisingSignal {
  name: string;
  stage: 'new' | 'rising';
  stories: number;
  expected: number;
  weeks: number[];
  accounts: number;
  categories: string[];
  samples: SignalSample[];
}

export interface CoveredName {
  name: string;
  stories: number;
  weeks: number[];
  categories: string[];
}

export interface SignalsFile {
  asOf: string;
  stories: number;
  rising: RisingSignal[];
  mostCovered: CoveredName[];
}

const isText = (v: unknown): v is string => typeof v === 'string';
const isCounts = (v: unknown) => Array.isArray(v) && v.every((n) => typeof n === 'number');
const isSample = (x: unknown): x is SignalSample => {
  const s = x as SignalSample;
  return !!s && isText(s.headline) && isText(s.date) && isText(s.category) && isText(s.url) && isText(s.briefing);
};

// Written with every daily build by the pipeline (src/services/kbTopics.js); a missing or corrupt file reads as
// "no data yet", and a malformed entry is dropped rather than taking the page or the API down.
export function getSignals(): SignalsFile | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'signals.json'), 'utf8'));
    if (!parsed || typeof parsed.asOf !== 'string' || !Array.isArray(parsed.rising) || !Array.isArray(parsed.mostCovered)) return null;
    const rising = (parsed.rising as RisingSignal[]).filter(
      (s) => s && isText(s.name) && Number.isFinite(s.stories) && isCounts(s.weeks) && Array.isArray(s.categories) && s.categories.every(isText) && Array.isArray(s.samples),
    );
    return {
      asOf: parsed.asOf,
      stories: Number(parsed.stories) || 0,
      rising: rising.map((s) => ({ ...s, samples: s.samples.filter(isSample) })),
      mostCovered: (parsed.mostCovered as CoveredName[])
        .filter((m) => m && isText(m.name) && Number.isFinite(m.stories) && isCounts(m.weeks))
        .map((m) => ({ ...m, categories: Array.isArray(m.categories) ? m.categories.filter(isText) : [] })),
    };
  } catch {
    return null;
  }
}

// The newest briefing is more than a week old: the counts describe that week, not this one.
export const isStale = (asOf: string, now = Date.now()) => now - Date.parse(`${asOf}T00:00:00Z`) > 8 * 24 * 3600 * 1000;

// A sample's item on this blog ("/articles/...#item-3-..."), from its GitHub digest link; the GitHub link if unknown.
export function briefingHref(sample: SignalSample): string {
  const file = /\/resources-(\d+)\.md/.exec(sample.briefing)?.[1];
  const category = getAllCategories().find((c) => c.name === sample.category);
  const summary = file && category ? findSummary([category.slug, `resources-${file}`]) : null;
  if (!summary) return sample.briefing;
  const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();
  const title = normalize(cleanTitle(sample.headline));
  const section = getArticleBySlug(summary.slug.split('/'))?.sections.find((s) => normalize(s.title) === title);
  return `/articles/${summary.slug}${section ? `#${section.id}` : ''}`;
}
