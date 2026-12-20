import { NextRequest, NextResponse } from 'next/server';
import { API_HEADERS } from '@/lib/api';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { getSignals } from '@/lib/signals';

const MAX_NAME_LENGTH = 40;

// XML cannot carry these: the C0 controls other than tab, newline and carriage return, the two
// noncharacters at the end of the BMP, and a lone surrogate. A badge is an XML document, so a name
// holding one of them has no answer that a parser accepts.
const NOT_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
const SVG_HEADERS = {
  ...API_HEADERS,
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=600',
  'X-Content-Type-Options': 'nosniff',
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function estimateTextWidth(text: string): number {
  return Math.max(36, Math.round(text.length * 6.8 + 14));
}

function renderShieldSvg(label: string, value: string, color: string): string {
  const safeLabel = escapeXml(label);
  const safeValue = escapeXml(value);
  const leftWidth = estimateTextWidth(label);
  const rightWidth = estimateTextWidth(value);
  const totalWidth = leftWidth + rightWidth;
  const leftCenter = (leftWidth / 2).toFixed(1);
  const rightCenter = (leftWidth + rightWidth / 2).toFixed(1);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="${safeLabel}: ${safeValue}">`,
    `<title>${safeLabel}: ${safeValue}</title>`,
    `<linearGradient id="s" x2="0" y2="100%">`,
    `<stop offset="0" stop-color="#bbb" stop-opacity=".1"/>`,
    `<stop offset="1" stop-opacity=".1"/>`,
    `</linearGradient>`,
    `<clipPath id="r"><rect width="${totalWidth}" height="20" rx="3" fill="#fff"/></clipPath>`,
    `<g clip-path="url(#r)">`,
    `<rect width="${leftWidth}" height="20" fill="#555"/>`,
    `<rect x="${leftWidth}" width="${rightWidth}" height="20" fill="${color}"/>`,
    `<rect width="${totalWidth}" height="20" fill="url(#s)"/>`,
    `</g>`,
    `<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="11">`,
    `<text x="${leftCenter}" y="15" fill="#010101" fill-opacity=".3">${safeLabel}</text>`,
    `<text x="${leftCenter}" y="14" fill="#fff">${safeLabel}</text>`,
    `<text x="${rightCenter}" y="15" fill="#010101" fill-opacity=".3">${safeValue}</text>`,
    `<text x="${rightCenter}" y="14" fill="#fff">${safeValue}</text>`,
    `</g>`,
    `</svg>`,
  ].join('');
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> | { name: string } },
) {
  const rate = checkRateLimit(`badge:${getClientIp(request)}`, 180, 60000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      { status: 429, headers: { ...API_HEADERS, 'Cache-Control': 'no-store', 'Retry-After': '60' } },
    );
  }

  const resolvedParams = await Promise.resolve(context.params);
  // Next.js has already percent-decoded the segment: decoding again fails on a literal "%" ("100%25" -> "100%")
  // and turns "%2541" into "A". A malformed escape never reaches this handler (Next answers it itself).
  const name = (resolvedParams?.name ?? '').trim();

  // Count characters, not UTF-16 units, so 21 emoji are 21 characters rather than 42.
  if (!name || [...name].length > MAX_NAME_LENGTH) {
    return NextResponse.json(
      { error: `Name must be between 1 and ${MAX_NAME_LENGTH} characters` },
      { status: 400, headers: API_HEADERS },
    );
  }

  if (NOT_XML.test(name)) {
    return NextResponse.json(
      { error: 'Name must not hold a character XML cannot carry' },
      { status: 400, headers: API_HEADERS },
    );
  }

  const needle = name.toLowerCase();
  const signals = getSignals();
  const risingMatch = signals?.rising.find((s) => s.name.toLowerCase() === needle);
  const coveredMatch = risingMatch
    ? undefined
    : signals?.mostCovered.find((m) => m.name.toLowerCase() === needle);
  const match = risingMatch ?? coveredMatch;

  const value = match
    ? `${match.stories} ${match.stories === 1 ? 'story' : 'stories'}/wk`
    : 'no data';
  const color = risingMatch ? '#0e8a16' : coveredMatch ? '#007ec6' : '#9f9f9f';
  const svg = renderShieldSvg(match ? match.name : name, value, color);

  return new NextResponse(svg, { status: 200, headers: SVG_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
