import { NextResponse } from 'next/server';
import { API_HEADERS } from '@/lib/api';
import { archiveHealth } from '@/lib/health';
import { getArticleSummaries } from '@/lib/markdown';
import { getSignals } from '@/lib/signals';

export function GET() {
  return NextResponse.json(archiveHealth(getArticleSummaries(), getSignals()?.asOf ?? null), {
    headers: API_HEADERS,
  });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: API_HEADERS });
}
