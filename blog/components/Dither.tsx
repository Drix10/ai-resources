'use client';

import { useEffect, useRef } from 'react';

const CELL = 5;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// The pixel cloud: soft value noise through an ordered dither, one square per cell. The seed fixes the
// shape, so it is the same on every load. Drawn once, and again when the canvas changes size.
export default function Dither({ seed, className }: { seed: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let s = seed;
    const N = 64;
    const grid = Array.from({ length: N * N }, () => (s = (s * 16807) % 2147483647) / 2147483647);
    const at = (i: number, j: number) => grid[(j % N) * N + (i % N)];
    const noise = (x: number, y: number) => {
      const i = Math.floor(x);
      const j = Math.floor(y);
      const u = (x - i) ** 2 * (3 - 2 * (x - i));
      const v = (y - j) ** 2 * (3 - 2 * (y - j));
      const top = at(i, j) + (at(i + 1, j) - at(i, j)) * u;
      const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u;
      return top + (low - top) * v;
    };
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
      for (let y = 0; y < h; y += CELL) {
        for (let x = 0; x < w; x += CELL) {
          const nx = x / 280;
          const ny = y / 280;
          const v = (noise(nx, ny) * 0.55 + noise(nx * 2.03, ny * 2.03) * 0.3 + noise(nx * 4.1, ny * 4.1) * 0.15 - 0.36) * 2.8;
          if (v <= BAYER[((y / CELL) & 3) * 4 + ((x / CELL) & 3)] / 16) continue;
          ctx.fillStyle = `rgba(191,219,254,${0.06 + 0.34 * Math.min(1, v)})`;
          ctx.fillRect(x, y, CELL - 1.4, CELL - 1.4);
        }
      }
    };
    // Observing also fires once at the start, which is the first draw.
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 120);
    });
    observer.observe(canvas);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [seed]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
