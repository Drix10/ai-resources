import fs from 'node:fs';
import path from 'node:path';
import { findSummary, getAllCategories } from '@/lib/markdown';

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
}

export interface SignalsFile {
  asOf: string;
  stories: number;
  rising: RisingSignal[];
  mostCovered: CoveredName[];
}

// Written with every daily build by the pipeline (src/services/kbTopics.js); a missing or corrupt file reads as
// "no data yet", and a malformed entry is dropped rather than taking the page down.
export function getSignals(): SignalsFile | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'signals.json'), 'utf8'));
    if (!parsed || typeof parsed.asOf !== 'string' || !Array.isArray(parsed.rising) || !Array.isArray(parsed.mostCovered)) return null;
    return {
      asOf: parsed.asOf,
      stories: Number(parsed.stories) || 0,
      rising: (parsed.rising as RisingSignal[]).filter((s) => s && typeof s.name === 'string' && Array.isArray(s.samples) && Array.isArray(s.weeks)),
      mostCovered: (parsed.mostCovered as CoveredName[]).filter((m) => m && typeof m.name === 'string' && Array.isArray(m.weeks)),
    };
  } catch {
    return null;
  }
}

// A sample's briefing on this blog ("/articles/..."), from its GitHub digest link; the GitHub link if unknown.
export function briefingHref(sample: SignalSample): string {
  const file = /\/resources-(\d+)\.md/.exec(sample.briefing)?.[1];
  const category = getAllCategories().find((c) => c.name === sample.category);
  const summary = file && category ? findSummary([category.slug, `resources-${file}`]) : null;
  return summary ? `/articles/${summary.slug}` : sample.briefing;
}
