import { cleanTitle, formatDate, getAllArticles, getArticleBySlug } from '@/lib/markdown';
import { headingId, plainText } from '@/lib/render';
import { jsonLd } from '@/lib/url';
import { topicsFor } from '@/lib/topics';
import { PERSON_ID, PORTFOLIO_URL, SITE_NAME, SITE_URL, absolute, topicHref } from '@/lib/site';
import ReadingProgress from '@/components/ReadingProgress';
import DigestToc from '@/components/DigestToc';
import CopyLink from '@/components/CopyLink';
import { Arrow } from '@/components/Marks';
import Page from '@/components/Page';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';

// Content only changes with a deploy, so a page never revalidates: the newest digests are rendered at
// build and every other one once, on its first visit after a deploy. (Rendering all ~2,100 at build
// took the build from about 1.5 to 9 minutes, growing with the archive toward the pipeline's 15-minute cap.)
export const dynamicParams = true;
export const revalidate = false;

export async function generateStaticParams() {
  const articles = getAllArticles();
  return articles.slice(0, 60).map((article) => ({
    slug: article.slug.split('/'),
  }));
}

const shorten = (text: string, max: number) => {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.replace(/\s+\S*$/, '') + '…';
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: 'Article not found', robots: { index: false, follow: false } };

  const fullTitle = cleanTitle(article.title);
  // The <title> is capped so title + site name stays within what search results show; the page
  // heading and structured data keep the full title.
  const title = shorten(fullTitle, 56);
  const base = article.description.trim();
  const n = article.itemCount && article.itemCount > 1 ? ` with ${article.itemCount} sourced items` : '';
  const description = shorten(base.length >= 90 ? base : `${base} A ${article.category} digest${n}, ${formatDate(article.date)}, by Drishtant Ghosh.`.trim(), 158);
  return {
    title,
    description,
    alternates: { canonical: article.canonicalUrl },
    // The share image is generated per digest by /og/<slug> (title, topic and date on a card).
    openGraph: {
      title: `${fullTitle} | ${SITE_NAME}`,
      description,
      url: article.canonicalUrl,
      type: 'article',
      publishedTime: article.date,
      modifiedTime: article.date,
      authors: [PORTFOLIO_URL],
      section: article.category,
      tags: [article.category, ...(article.items || []).slice(0, 6).map(cleanTitle)],
      images: [{ url: absolute(`/og/${article.slug}`), width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, creator: '@DrishtantGhosh', images: [absolute(`/og/${article.slug}`)] },
  };
}

// Outbound sources cited by a digest, taken from its rendered "Sources" lists.
function citedSources(sections: { html: string }[], limit = 25): string[] {
  const urls = new Set<string>();
  for (const s of sections) {
    for (const block of s.html.split('<h3 class="label sources">').slice(1)) {
      const list = block.split('<h3')[0];
      for (const m of list.matchAll(/<a href="(https?:\/\/[^"]+)"/g)) {
        const url = m[1].replace(/&amp;/g, '&');
        if (!url.startsWith(SITE_URL)) urls.add(url);
        if (urls.size >= limit) return [...urls];
      }
    }
  }
  return [...urls];
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const isFolderResource =
    article.category.toLowerCase() !== 'personal' &&
    article.category.toLowerCase() !== 'linkedin insights';

  const githubFileUrl = isFolderResource
    ? `https://github.com/Drix10/ai-resources/blob/main/${encodeURIComponent(article.category)}/${encodeURIComponent(article.filename)}`
    : 'https://github.com/Drix10/ai-resources';

  const topics = isFolderResource
    ? (() => {
        const seen = new Map<string, number>();
        const bySlug = new Map<string, { slug: string; name: string }>();
        for (const chunk of article.content.split(/^(?=### )/m).filter((part) => part.startsWith('### '))) {
          const newline = chunk.indexOf('\n');
          const heading = chunk.slice(4, newline < 0 ? undefined : newline).trim();
          const anchor = headingId(heading);
          const repeat = seen.get(anchor) ?? 0;
          seen.set(anchor, repeat + 1);
          const briefing = `${githubFileUrl}#${anchor}${repeat ? `-${repeat}` : ''}`;
          for (const topic of topicsFor(briefing)) bySlug.set(topic.slug, topic);
        }
        return [...bySlug.values()];
      })()
    : [];

  const isEssay = article.category.toLowerCase() === 'personal';
  const headlineText = cleanTitle(article.title);
  const sources = citedSources(article.sections);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': isEssay ? 'BlogPosting' : 'TechArticle',
    '@id': `${article.canonicalUrl}#article`,
    headline: shorten(headlineText, 110),
    description: article.description,
    url: article.canonicalUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': article.canonicalUrl },
    image: [absolute(`/og/${article.slug}`)],
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: 'en',
    articleSection: article.category,
    keywords: [article.category, ...(article.items || []).slice(0, 8).map(cleanTitle)].join(', '),
    wordCount: article.wordCount,
    timeRequired: `PT${article.readingTimeMinutes}M`,
    isAccessibleForFree: true,
    about: { '@type': 'Thing', name: article.category },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(isFolderResource ? { isBasedOn: githubFileUrl } : {}),
    ...(sources.length ? { citation: sources.map((url) => ({ '@type': 'CreativeWork', url })) } : {}),
    ...(article.sections.length > 1
      ? { hasPart: article.sections.slice(0, 30).map((s) => ({ '@type': 'WebPageElement', name: s.title, url: `${article.canonicalUrl}#${s.id}` })) }
      : {}),
    author: { '@type': 'Person', '@id': PERSON_ID, name: 'Drishtant Ghosh', url: PORTFOLIO_URL },
    publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/avatar.png` } },
  };
  const techArticleSchema = articleSchema;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: article.category, item: absolute(topicHref(article.categorySlug)) },
      { '@type': 'ListItem', position: 3, name: headlineText, item: article.canonicalUrl },
    ],
  };

  const digestSections = article.sections;
  const isDigest = digestSections.length > 0;
  const hasToc = digestSections.length > 1;
  // The page heading is the digest's lead item, so the page is named for what it leads with.
  const headline = cleanTitle(isDigest ? digestSections[0].title : article.title) || cleanTitle(article.title);
  const siblings = getAllArticles().filter((a) => a.category === article.category && a.slug !== article.slug);
  const related = siblings.slice(0, 4);

  // Single essays carry their own H1 and table of contents in the markdown; the page already shows both.
  const essayHtml = article.htmlContent
    .replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, '')
    .replace(/<h2 id="table-of-contents">[\s\S]*?(?=<h2)/, '');
  const toc = isDigest
    ? digestSections.map((s) => ({ id: s.id, title: s.title }))
    : [...essayHtml.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(([, id, title]) => ({ id, title: plainText(title) }));

  return (
    <Page
      above={
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <li>
              <Link href="/categories">Topics</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/categories/${article.categorySlug}`}>{article.category}</Link>
            </li>
          </ol>
        </nav>
      }
      title={headline}
      lead={
        <>
          <time dateTime={article.date}>{formatDate(article.date)}</time>
          {hasToc ? `, ${digestSections.length} items` : ''}, <span className="whitespace-nowrap">{article.readingTimeMinutes} min read</span>
        </>
      }
    >
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(techArticleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />

      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {toc.length > 1 ? (
          <DigestToc label={isEssay ? 'In this essay' : 'In this digest'} items={toc} />
        ) : (
          <p className="label hidden leading-relaxed text-faint lg:block">
            {isEssay ? 'Founder notes, written by hand' : article.category}
          </p>
        )}

        <div className="min-w-0">
          <article className="digest">
            {isDigest ? (
              digestSections.map((s, i) => (
                <section key={s.id} id={s.id} className={i === 0 ? '' : 'mt-14 border-t pt-14'}>
                  {/* The first item is already the page heading above, so it gets no heading of its own. */}
                  {i > 0 && (
                    <div className="mb-5 flex max-w-[46rem] items-start justify-between gap-4">
                      <h2 className="max-w-[34ch] !text-[1.625rem] sm:!text-[1.875rem]" style={{ margin: 0 }}>
                        {s.title}
                      </h2>
                      <CopyLink id={s.id} label={s.title} />
                    </div>
                  )}
                  <div dangerouslySetInnerHTML={{ __html: s.html }} />
                </section>
              ))
            ) : (
              <div dangerouslySetInnerHTML={{ __html: essayHtml }} />
            )}
          </article>

          <div className="mt-16 space-y-3 border-t pt-8 text-[0.9375rem]">
            {topics.length > 0 && (
              <p>
                More about{' '}
                {topics.map((topic, index) => (
                  <span key={topic.slug}>
                    {index > 0 ? ', ' : null}
                    <Link href={`/topics/${topic.slug}`} className="link">{topic.name}</Link>
                  </span>
                ))}
                .
              </p>
            )}
            {isFolderResource && (
              <p>
                This digest is also a plain Markdown file in the{' '}
                <a href={githubFileUrl} target="_blank" rel="noopener noreferrer" className="link">
                  ai-resources repository on GitHub
                </a>
                .
              </p>
            )}
            <p>
              {isEssay ? 'Written by' : 'Collected and published by'}{' '}
              <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="link">
                Drishtant Ghosh
              </a>
              , a founder and engineer working on AI systems, developer infrastructure and security. Found a mistake?{' '}
              <a href="mailto:ggdrishtant@gmail.com" className="link">
                Email me
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-20">
          <h2 id="related" className="h2">
            More from <span>{article.category}</span>
          </h2>
          <ul className="mt-8 border-t">
            {related.map((r) => (
              <li key={r.slug} className="border-b">
                <Link href={`/articles/${r.slug}`} prefetch={false} className="group flex items-baseline justify-between gap-6 py-4">
                  <span className="text-[1.125rem] text-ink transition-colors group-hover:text-ice">{cleanTitle(r.title)}</span>
                  <time dateTime={r.date} className="label shrink-0 text-faint">
                    {formatDate(r.date)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/categories/${article.categorySlug}`} className="btn btn-dark btn-small mt-8">
            All {siblings.length + 1} digests <Arrow />
          </Link>
        </section>
      )}
    </Page>
  );
}
