import { sitemapEntries, sitemapXml } from '@/lib/sitemap';

// A route handler (not app/sitemap.ts) so the cache header below is the only one on the response:
// Next adds "public, max-age=0, must-revalidate" to metadata routes, next to any header set in next.config.
export const dynamic = 'force-static';

const SITEMAP_CACHE = 'public, max-age=3600, s-maxage=86400';

export function GET() {
  return new Response(sitemapXml(sitemapEntries()), {
    headers: { 'Content-Type': 'application/xml', 'Cache-Control': SITEMAP_CACHE },
  });
}
