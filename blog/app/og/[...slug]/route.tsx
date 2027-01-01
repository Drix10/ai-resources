import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { cleanTitle, findSummary, formatDate } from '@/lib/markdown';
import { absolute } from '@/lib/site';

// A share card per digest (what it is about, where it sits, when) instead of one site-wide picture.
// Lives under /og/<slug> because file-based image routes cannot sit beneath a catch-all segment.
// Content only changes with a deploy, so a card is rendered once per deploy, never re-rendered daily.
export const revalidate = false;

const SIZE = { width: 1200, height: 630 };
// The stepped edge into the ink band, as on the site: column heights in 40px columns.
const STEPS = [0, 24, 0, 24, 48, 24, 24, 48, 24, 0, 24, 24, 48, 24, 0, 24, 24, 48, 48, 24, 0, 24, 48, 24, 24, 0, 48, 24, 24, 0];

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const summary = findSummary(slug);
  if (!summary) {
    return new Response('Briefing not found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  // A digest is named for its lead item; an essay has a title of its own, and its items are only headings.
  const items = summary.isPersonal ? [] : summary.items ?? [];
  const title = cleanTitle(items[0] || summary.title);
  const category = summary.isPersonal ? 'Founder notes' : summary.category;
  const meta = `${formatDate(summary.date)}${items.length > 1 ? `  |  ${summary.itemCount} items` : ''}`;
  const fontSize = title.length > 90 ? 52 : title.length > 55 ? 64 : 78;

  try {
    // One static weight of the site's face: the renderer reads neither woff2 nor variable fonts.
    const geist = fs.readFileSync(path.join(process.cwd(), 'app', 'fonts', 'geist-500.ttf'));
    const image = new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#1e40af',
          backgroundImage:
            'radial-gradient(circle at 85% 15%, #3b82f6 0%, rgba(59,130,246,0) 50%), radial-gradient(circle at 5% 5%, #0b1e5b 0%, rgba(11,30,91,0) 60%)',
          color: '#f8fafc',
          fontFamily: 'Geist',
          padding: '60px 72px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 30, color: '#bfdbfe' }}>
          <div style={{ display: 'flex' }}>{category}</div>
          <div style={{ display: 'flex' }}>{meta}</div>
        </div>
        <div style={{ display: 'flex', marginTop: 44, fontSize, lineHeight: 1.1, letterSpacing: -2, maxWidth: 1040 }}>{title}</div>
        <div style={{ position: 'absolute', left: 0, bottom: 112, width: 1200, height: 48, display: 'flex', alignItems: 'flex-end' }}>
          {STEPS.map((h, k) => (
            <div key={k} style={{ width: 40, height: h, background: '#05070d' }} />
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: 1200,
            height: 113,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#05070d',
            padding: '0 72px',
            fontSize: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="44" height="44" viewBox="0 0 11 11" style={{ marginRight: 18 }}>
              <path fill="#F8FAFC" d="M1 0h1v1h1v1h5V1h1V0h1v8H9v1H8v1H3V9H2V8H1z" />
              <path fill="#05070D" d="M2 3h3v3H2zM6 3h3v3H6z" />
              <path fill="#FBBF24" d="M3 4h1v1H3zM7 4h1v1H7zM5 6h1v1H5z" />
            </svg>
            Drix10 Blog
          </div>
          <div style={{ display: 'flex', color: '#aab6cc' }}>by Drishtant Ghosh</div>
        </div>
      </div>
    ),
    { ...SIZE, fonts: [{ name: 'Geist', data: geist, weight: 500 as const }] },
    );
    // Render now, so a renderer failure is caught here instead of while the response streams.
    const body = await image.arrayBuffer();
    return new Response(body, {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' },
    });
  } catch {
    // Never leave a share link with a broken image: fall back to the site-wide card.
    // The public address, not request.url: behind a reverse proxy that is the server's own localhost.
    return Response.redirect(absolute('/og-image.jpg'), 302);
  }
}
