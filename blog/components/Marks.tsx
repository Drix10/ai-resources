// The small drawings used on every page, the same as on drix10.com: the owl, the pixel arrow and the stepped edge.

export function OwlMark({ className = 'h-[26px] w-[26px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 11 11" aria-hidden="true" className={className} shapeRendering="crispEdges">
      <path fill="#F8FAFC" d="M1 0h1v1h1v1h5V1h1V0h1v8H9v1H8v1H3V9H2V8H1z" />
      <path fill="#05070D" d="M2 3h3v3H2zM6 3h3v3H6z" />
      <path fill="#FBBF24" d="M3 4h1v1H3zM7 4h1v1H7zM5 6h1v1H5z" />
    </svg>
  );
}

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 7 7" aria-hidden="true" className={`px-arrow ${className}`}>
      <path d="M0 3h6v1H0zM3 0h1v1H3zM4 1h1v1H4zM5 2h1v1H5zM5 4h1v1H5zM4 5h1v1H4zM3 6h1v1H3z" />
    </svg>
  );
}

// Columns of pixels of uneven height, from a fixed seed so server and client draw the same edge.
export function StepEdge() {
  let s = 7;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let d = '';
  for (let x = 0; x < 1440; x += 24) {
    const h = [16, 16, 32, 32, 48][Math.floor(next() * 5)];
    d += `M${x} ${64 - h}h24.5v${h}h-24.5z`;
    if (next() < 0.18) d += `M${x} ${32 - h}h24v16h-24z`;
  }
  return (
    <svg viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true" className="step-edge -mb-px mt-14 block h-10 w-full fill-paper sm:mt-20 sm:h-16">
      <path d={d} />
    </svg>
  );
}
