import fs from 'node:fs';
import path from 'node:path';

export interface MovementSample {
  headline: string;
  date: string;
  category: string;
  url: string;
}

export interface Movement {
  key: string;
  title: string;
  category: string;
  stage: 'rising' | 'watch';
  ladder: [number, number, number];
  briefings: number;
  days: number;
  latest: string;
  samples: MovementSample[];
}

export interface MovementsFile {
  builtOn: string;
  windowDays: number;
  movements: Movement[];
}

// Written weekly by the pipeline (scripts/movements.js runMovements); absent until
// the first run ships it, so every reader treats a missing file as "no data yet".
export function getMovements(): MovementsFile | null {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'lib', 'movements.json'), 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.movements)) return null;
    // A corrupt row must not take the whole page down: keep only well-formed movements.
    const movements = (parsed.movements as Movement[]).filter(
      (m) => m && typeof m.key === 'string' && typeof m.title === 'string' && Array.isArray(m.samples),
    );
    return { ...parsed, movements } as MovementsFile;
  } catch {
    return null;
  }
}
