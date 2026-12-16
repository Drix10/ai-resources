/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' }],
      },
    ];
  },
  async redirects() {
    return [
      // The About page is the portfolio.
      { source: '/about', destination: `${process.env.NEXT_PUBLIC_PORTFOLIO_URL || 'https://drix10.com'}`, permanent: true },
      // Page 1 of every list is the list itself.
      { source: '/archive/1', destination: '/', permanent: true },
      { source: '/categories/:category/page/1', destination: '/categories/:category', permanent: true },
    ];
  },
};

module.exports = nextConfig;
