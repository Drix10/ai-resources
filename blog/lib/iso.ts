// The geometry behind the signals drawing, in the same projection as the drawings on drix10.com.
// Pure, so it is unit-tested; components/SignalPanel.tsx draws the result.

// The plane runs 0 to 120 across and 0 to 80 deep; z lifts a point off it.
export const project = (u: number, v: number, z = 0): [number, number] => [180 + 3.3 * u - 2.1 * v, 0.6 * u + 1.55 * v - z];

const path = (points: [number, number, number?][]) =>
  `M${points.map(([u, v, z]) => project(u, v, z).map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}Z`;

export interface Box {
  front: string; // '' when nothing was counted: the box is then a flat tile
  side: string;
  top: string;
  peak: [number, number]; // the middle of the top face
}

const WEEKS = 4;
const DEEP = 80 / WEEKS;
const TALLEST = 170;

// One row per name, one box per week. This week stands at the back, where its tall boxes hide nothing,
// and comes first in the row, so painting the boxes in order overlaps them correctly.
export function signalRows(signals: { weeks: number[] }[]): Box[][] {
  const max = Math.max(1, ...signals.flatMap((s) => s.weeks));
  const wide = 120 / Math.max(6, signals.length);
  return signals.map((s, i) =>
    s.weeks
      .slice(-WEEKS)
      .reverse()
      .map((n, k): Box => {
        const [u0, u1] = [(i + 0.14) * wide, (i + 0.86) * wide];
        const [v0, v1] = [(k + 0.14) * DEEP, (k + 0.86) * DEEP];
        // Square root, so an ordinary week still shows beside the biggest one.
        const h = n > 0 ? 4 + TALLEST * Math.sqrt(n / max) : 0;
        return {
          front: h ? path([[u0, v1], [u1, v1], [u1, v1, h], [u0, v1, h]]) : '',
          side: h ? path([[u1, v0], [u1, v1], [u1, v1, h], [u1, v0, h]]) : '',
          top: path([[u0, v0, h], [u1, v0, h], [u1, v1, h], [u0, v1, h]]),
          peak: project((u0 + u1) / 2, (v0 + v1) / 2, h),
        };
      }),
  );
}
