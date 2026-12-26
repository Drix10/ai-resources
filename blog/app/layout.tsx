import Link from 'next/link';
import localFont from 'next/font/local';
import type { Metadata, Viewport } from 'next';
import { getAllCategories } from '@/lib/markdown';
import Dither from '@/components/Dither';
import { Arrow, OwlMark } from '@/components/Marks';
import ThemeToggle from '@/components/ThemeToggle';
import { jsonLd } from '@/lib/url';
import { PERSON_ID, PORTFOLIO_URL, SITE_URL } from '@/lib/site';
import './globals.css';

// Geist and Geist Mono (SIL OFL 1.1, fonts/Geist-OFL.txt), the same files drix10.com serves.
const sans = localFont({ src: './fonts/geist.woff2', weight: '100 900', variable: '--font-sans' });
const mono = localFont({ src: './fonts/geist-mono.woff2', weight: '100 900', variable: '--font-mono' });

export const viewport: Viewport = {
  themeColor: '#1E40AF',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

// The first part runs before first paint, so a saved theme never flashes the wrong palette. The second turns
// the header solid once the page scrolls (.scrolled in globals.css).
const headScript = `try{var q=new URLSearchParams(location.search).get('theme');var t=q||localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}addEventListener('scroll',function(){document.documentElement.classList.toggle('scrolled',scrollY>8)},{passive:true})`;

const FOOTER = [
  {
    title: 'Follow',
    links: [
      { href: '/signals', label: 'Signals' },
      { href: '/weekly', label: 'Weekly signals' },
      { href: '/timeline', label: 'Release timeline' },
      { href: '/topics', label: 'Companies and models' },
      { href: '/sources', label: 'Sources' },
      { href: '/categories/personal', label: 'Founder notes' },
    ],
  },
  {
    title: 'Use the data',
    links: [
      { href: '/search', label: 'Search' },
      { href: '/rss.xml', label: 'RSS' },
      { href: '/api/signals', label: 'Signals as JSON' },
      { href: '/llms.txt', label: 'llms.txt' },
      { href: '/sitemap.xml', label: 'Sitemap' },
    ],
  },
];

const ELSEWHERE = [
  { href: PORTFOLIO_URL, label: 'Portfolio' },
  { href: 'https://github.com/Drix10', label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/drix10', label: 'LinkedIn' },
  { href: 'https://x.com/DrishtantGhosh', label: 'X' },
  { href: 'mailto:ggdrishtant@gmail.com', label: 'Email' },
];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Drishtant Ghosh (Drix10) — Technical Research & Engineering Hub',
    template: '%s | Drix10 Blog',
  },
  description: 'Authoritative technical research, system designs, cybersecurity notes, and autonomous AI architectures by Drishtant Ghosh (Drix10).',
  keywords: [
    'Drishtant Ghosh',
    'Drix10',
    'Drishtant Ghosh Drix10',
    'Drishtant Ghosh AI',
    'Drishtant Ghosh Cybersecurity',
    'Drishtant Ghosh Founder',
    'Drishtant Ghosh Blogs',
    'Drix10 Blogs',
    'AI Engineering',
    'Cybersecurity',
    'System Architecture',
    'Software Development',
    'LLM Engineering',
    'Autonomous Agents'
  ],
  authors: [{ name: 'Drishtant Ghosh (Drix10)', url: PORTFOLIO_URL }],
  creator: 'Drishtant Ghosh (Drix10)',
  publisher: 'Drishtant Ghosh',
  applicationName: 'Drix10 Blogs',
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // Optional ownership tokens from Search Console / Bing Webmaster Tools, set as env vars.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
  },
  icons: {
    icon: '/avatar.png',
    shortcut: '/avatar.png',
    apple: '/avatar.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Drix10 Blogs — Drishtant Ghosh',
    title: 'Drishtant Ghosh (Drix10) — Technical Research & Engineering Hub',
    description: 'Curated technical research, system architectures, cybersecurity breakdowns, and AI engineering notes by Drishtant Ghosh (Drix10).',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'What happened in AI, linked to its source, in white on a blue pixel field',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Drishtant Ghosh (Drix10) — Technical Research & Engineering Hub',
    description: 'Curated technical research, system architectures, and AI engineering notes by Drishtant Ghosh (Drix10).',
    creator: '@DrishtantGhosh',
    images: ['/og-image.jpg'],
  },
  alternates: {
    canonical: SITE_URL,
    types: {
      'application/rss+xml': `${SITE_URL}/rss.xml`,
    },
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'format-detection': 'telephone=no',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = getAllCategories();
  const rootKnowledgeGraphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: 'Drishtant Ghosh',
        alternateName: ['Drix10', 'drix10', 'Drix'],
        url: PORTFOLIO_URL,
        image: `${SITE_URL}/avatar.png`,
        jobTitle: 'Technical Founder & Engineer',
        description: 'Technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity. Author and curator at Drix10 Blogs.',
        sameAs: [
          'https://github.com/Drix10',
          'https://www.linkedin.com/in/drix10',
          'https://peerlist.io/drix10',
          'https://medium.com/@drix10',
          'https://x.com/DrishtantGhosh',
        ],
        knowsAbout: [
          'Artificial Intelligence',
          'Large Language Models',
          'Cybersecurity',
          'System Architecture',
          'Autonomous Agent Workflows',
          'Next.js',
          'Full Stack Engineering',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Drix10 Blogs by Drishtant Ghosh',
        description: 'Continuous engineering research, AI system architectures, and cybersecurity breakdowns by Drishtant Ghosh (Drix10).',
        publisher: {
          '@id': PERSON_ID,
        },
        author: {
          '@id': PERSON_ID,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <link rel="icon" href="/avatar.png" type="image/png" />
        <link rel="apple-touch-icon" href="/avatar.png" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(rootKnowledgeGraphSchema) }} />
      </head>
      <body className="relative flex min-h-screen flex-col">
        <a href="#main" className="sr-only bg-ink px-4 py-2.5 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">
          Skip to content
        </a>
        <div className="ground" aria-hidden />
        <div className="guides hidden sm:block" aria-hidden />
        <Dither seed={11} className="field-pixels" />

        <header className="site-head">
          <div className="wrap">
            <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap text-[1.125rem] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[1.25rem]">
              <OwlMark />
              Drix10 Blog
            </Link>
            <nav aria-label="Primary" className="label ml-auto flex items-center">
              <Link href="/categories" className="nav-link">
                Topics
              </Link>
              <Link href="/signals" className="nav-link">
                Signals
              </Link>
              <Link href="/timeline" className="nav-link max-md:hidden">
                Releases
              </Link>
              <Link href="/categories/personal" className="nav-link max-md:hidden">
                Founder notes
              </Link>
              <Link href="/search" className="nav-link max-lg:hidden">
                Search
              </Link>
            </nav>
            <div className="-mr-2.5 flex items-center gap-3 sm:mr-0">
              <ThemeToggle />
              <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-small max-sm:hidden">
                Portfolio <Arrow />
              </a>
            </div>
          </div>
        </header>

        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>

        <footer className="band">
          <div className="wrap">
            <div className="border-t pb-10 pt-12">
              <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1.4fr_1fr]">
                <div>
                  <h2 className="label mb-4 text-faint">Popular topics</h2>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem]">
                    {categories.slice(0, 14).map((c) => (
                      <li key={c.slug}>
                        <Link href={`/categories/${c.slug}`} className="block py-1 transition-colors hover:text-ice">
                          {c.name}
                        </Link>
                      </li>
                    ))}
                    <li className="py-1">
                      <Link href="/categories" className="link">
                        All {categories.length} topics
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-x-8">
                  {FOOTER.map((group) => (
                    <div key={group.title}>
                      <h2 className="label mb-4 text-faint">{group.title}</h2>
                      <ul className="text-[0.9375rem]">
                        {group.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} prefetch={false} className="block py-1 transition-colors hover:text-ice">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-12 border-t pt-6 text-[0.9375rem] text-faint">
                By Drishtant Ghosh. Short, sourced digests on AI, developer tools and security, collected daily.
              </p>
              <ul className="label mt-4 flex flex-wrap gap-x-6 gap-y-1">
                {ELSEWHERE.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="me noopener noreferrer" className="block py-2 transition-colors hover:text-ice">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
