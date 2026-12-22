import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const match = pathname.match(/^\/topics\/([^/]+)(\/.*)?$/);
  if (!match) return NextResponse.next();
  const lower = match[1].toLowerCase();
  if (match[1] === lower) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/topics/${lower}${match[2] ?? ''}`;
  url.search = search;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: '/topics/:path*',
};
