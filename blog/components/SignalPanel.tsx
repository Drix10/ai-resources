import Link from 'next/link';
import { Arrow } from '@/components/Marks';
import { project, signalRows, type Box } from '@/lib/iso';
import { formatDate } from '@/lib/markdown';
import { briefingHref, type SignalsFile } from '@/lib/signals';
import { searchUrl } from '@/lib/url';

const EDGE = 9; // slab thickness
const FLAG_Y = -206;
const WEEKS = ['This week', 'Last week', '2 weeks ago', '3 weeks ago'];

// Top, front and side of a box. Amber is this week, and only on the open name.
const PAST = ['#2A4BA8', '#16296B', '#101E52'];
const THIS_WEEK = ['#3B82F6', '#1E40AF', '#17318A'];
const LIT_PAST = ['#EFF6FF', '#8DB8F5', '#6A9AE6'];
const LIT_NOW = ['#FBBF24', '#B8860B', '#8A6408'];

const at = (u: number, v: number, z = 0) => project(u, v, z).map((n) => Math.round(n * 10) / 10).join(' ');

function Boxes({ row, now, past }: { row: Box[]; now: string[]; past: string[] }) {
  return (
    <>
      {row.map((box, k) => {
        const [top, front, side] = k === 0 ? now : past;
        return (
          <g key={k}>
            {box.front && <path d={box.front} fill={front} />}
            {box.side && <path d={box.side} fill={side} />}
            <path d={box.top} fill={box.front ? top : 'rgba(148,163,184,.12)'} />
          </g>
        );
      })}
    </>
  );
}

// What is covered well above its usual level this week: a drawing of the last four weeks beside the names.
// Opening a name lights its row, in CSS alone, so it works without JavaScript. Children go under the drawing.
export default function SignalPanel({
  file,
  names,
  headlines,
  more,
  children,
}: {
  file: SignalsFile;
  names: number;
  headlines: number;
  more?: boolean;
  children?: React.ReactNode;
}) {
  const rising = file.rising.slice(0, names);
  const rows = signalRows(rising);
  const stories = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'story' : 'stories'}`;
  const light = rising.map((_, i) => `.signals:has(details:nth-of-type(${i + 1})[open]) .row-${i}{--on:1}`).join('');

  return (
    <section aria-labelledby="rising" className="signals panel mt-12 sm:mt-14">
      <style dangerouslySetInnerHTML={{ __html: light }} />
      <div className="panel-bar label">
        <h2 id="rising" className="flex items-center gap-2.5 text-ice">
          <i className="h-1.5 w-1.5 bg-amber" aria-hidden />
          Rising in the week to {formatDate(file.asOf)}
        </h2>
        <span className="hidden sm:inline">{stories(file.stories)} counted</span>
      </div>
      <div className={`grid gap-x-10 px-4 pb-6 pt-4 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:pr-10 ${children ? 'lg:grid-rows-[auto_1fr]' : ''}`}>
        <svg
          viewBox="0 -232 760 442"
          role="img"
          aria-label={`Stories a week over the last four weeks for ${rising.map((s) => s.name).join(', ')}.`}
          className="block h-auto w-[128%] max-w-none self-center sm:w-full"
        >
          <defs>
            <radialGradient id="signal-glow">
              <stop offset="0" stopColor="#3B82F6" stopOpacity=".28" />
              <stop offset="1" stopColor="#3B82F6" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={288} cy={104} rx={286} ry={104} fill="url(#signal-glow)" />
          <path d={`M${at(0, 80)}L${at(120, 80)}L${at(120, 0)}v${EDGE}L${at(120, 80, -EDGE)}L${at(0, 80, -EDGE)}Z`} fill="#0A1330" stroke="rgba(191,219,254,.3)" />
          <path d={`M${at(0, 0)}L${at(120, 0)}L${at(120, 80)}L${at(0, 80)}Z`} fill="#070C1B" stroke="rgba(191,219,254,.55)" />
          <path d={`M${at(0, 80, -EDGE / 2)}L${at(120, 80, -EDGE / 2)}`} stroke="rgba(191,219,254,.5)" strokeWidth={EDGE - 4} strokeDasharray="1 7" />
          {rows.map((row, i) => (
            <g key={rising[i].name}>
              <Boxes row={row} now={THIS_WEEK} past={PAST} />
              <g className={`row-${i} lit`}>
                <Boxes row={row} now={LIT_NOW} past={LIT_PAST} />
              </g>
            </g>
          ))}
          {WEEKS.map((week, k) => {
            const [x, y] = project(120, (k + 0.5) * 20);
            return (
              <g key={week} className="max-sm:hidden">
                <path d={`M${x + 6} ${y}h12`} stroke="rgba(191,219,254,.6)" />
                <text x={x + 26} y={y + 4} fontSize={12} letterSpacing={1.2} fill={k ? '#8493AE' : '#BFDBFE'} className="font-mono">
                  {week.toUpperCase()}
                </text>
              </g>
            );
          })}
          {rows.map((row, i) => {
            const [x, y] = row[0]?.peak ?? [0, 0];
            return (
              <g key={rising[i].name} className={`row-${i} lit max-sm:hidden`}>
                <path d={`M${x} ${y}V${FLAG_Y}h10`} fill="none" stroke="#FBBF24" strokeOpacity={0.7} />
                <text x={x + 18} y={FLAG_Y + 6} fontSize={20} fontWeight={500} letterSpacing={-0.4} fill="#F8FAFC">
                  {rising[i].name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className={`acc border-t [&_summary]:py-3.5 [&_summary]:text-[1.125rem] ${children ? 'self-start lg:row-span-2' : 'self-center'}`}>
          {rising.map((s, i) => (
            <details key={s.name} name="signal" open={i === 0}>
              <summary>
                {s.name}
                {s.stage === 'new' && <b className="label -translate-y-px self-center border border-edge px-1.5 py-1 !text-[0.625rem] text-ice">New</b>}
                <span className="label ml-auto shrink-0 text-faint">{stories(s.stories)}</span>
              </summary>
              <p className="text-[0.9375rem] text-faint">
                Usually {s.expected}. From {s.accounts} {s.accounts === 1 ? 'account' : 'accounts'}, over the last four weeks {s.weeks.join(', ')}.
              </p>
              <ul className="mt-3 space-y-2 pb-3 text-[0.96875rem] leading-snug">
                {s.samples.slice(0, headlines).map((x) => (
                  <li key={x.briefing + x.headline}>
                    <Link href={briefingHref(x)} prefetch={false} className="link">
                      {x.headline}
                    </Link>
                    {x.url && (
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="ml-2 whitespace-nowrap text-[0.875rem] text-faint hover:text-ice">
                        post<span className="sr-only"> about {x.headline}</span> ↗
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <Link href={searchUrl({ q: s.name })} className="label mb-5 inline-flex items-center gap-2.5 text-ice">
                Everything on {s.name} <Arrow className="!h-3 !w-3" />
              </Link>
            </details>
          ))}
          {more && (
            <Link href="/signals" className="btn btn-dark btn-small mt-6">
              All signals this week <Arrow />
            </Link>
          )}
        </div>
        {children && <div className="lg:col-start-1 lg:row-start-2">{children}</div>}
      </div>
    </section>
  );
}
