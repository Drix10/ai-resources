import fs from 'node:fs';
import path from 'node:path';

export interface WeekRising {
  name: string;
  stage: 'new' | 'rising';
  stories: number;
  expected: number;
}

export interface WeekCovered {
  name: string;
  stories: number;
}

export interface Week {
  asOf: string; // the week's last day, YYYY-MM-DD
  stories: number;
  rising: WeekRising[];
  mostCovered: WeekCovered[];
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isRising = (x: unknown): x is WeekRising => {
  const r = x as WeekRising;
  return !!r && isText(r.name) && (r.stage === 'new' || r.stage === 'rising') && isCount(r.stories) && isCount(r.expected);
};
const isCovered = (x: unknown): x is WeekCovered => {
  const c = x as WeekCovered;
  return !!c && isText(c.name) && isCount(c.stories);
};

// The parsed file's weeks, newest first; a malformed week is dropped rather than taking a page or an API down.
export function parseWeeks(raw: unknown): Week[] {
  if (!Array.isArray(raw)) return [];
  const weeks: Week[] = [];
  for (const w of raw as Week[]) {
    if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(String(w.asOf)) || !Array.isArray(w.rising) || !Array.isArray(w.mostCovered)) continue;
    weeks.push({ asOf: w.asOf, stories: Number(w.stories) || 0, rising: w.rising.filter(isRising), mostCovered: w.mostCovered.filter(isCovered) });
  }
  return weeks.sort((a, b) => (a.asOf < b.asOf ? 1 : a.asOf > b.asOf ? -1 : 0));
}

// The last 12 weeks of signals, each as published that week. Written with every daily build by the pipeline
// (src/services/signals.js, signalsHistory); a missing or corrupt file reads as "no history yet".
export function getWeeks(): Week[] {
  try {
    return parseWeeks(JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'signals-history.json'), 'utf8')));
  } catch {
    return [];
  }
}
